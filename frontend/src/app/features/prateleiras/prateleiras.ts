import { Component, signal, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LivroService } from '../../core/livro.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { Livro } from '../../models/livro.model';

export interface LivroVitrine {
  id: string;
  titulo: string;
  formato: string;
  nota: number;
  avaliacoes: number;
  preco: number;
  precoAntigo?: number;
  selo?: string;
  capa: string;
}

export interface PrateleiraItem {
  id: string;
  titulo: string;
  linkTexto: string;
  livros: LivroVitrine[];
}

// Ordem e nome das prateleiras da página inicial.
// "palavra" é o pedaço do texto da categoria no banco que identifica o grupo.
const GRUPOS = [
  { id: 'manhwas', titulo: 'Manhwas', palavra: 'manhwa' },
  { id: 'mangas', titulo: 'Mangás', palavra: 'mang' },
  { id: 'terror', titulo: 'Terror & Suspense', palavra: 'terror' },
  { id: 'romance', titulo: 'Romance', palavra: 'romance' },
  { id: 'tecnologia', titulo: 'Tecnologia', palavra: 'tecnologia' },
];

const CHAVE_TOKEN = 'yomeru_token';

@Component({
  selector: 'app-prateleiras',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './prateleiras.html',
  styleUrl: './prateleiras.css',
})
export class Prateleiras implements OnDestroy {
  private http = inject(HttpClient);
  private livroService = inject(LivroService);
  private carrinhoService = inject(CarrinhoService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  readonly itensPorPagina = 6;
  readonly livrosPorPrateleira = 12;

  prateleiras: PrateleiraItem[] = [];
  indices = signal<Record<string, number>>({});

  // Guarda o livro "completo" (formato do site) para mandar ao carrinho
  private livrosPorId = new Map<string, Livro>();
  private timers: Record<string, ReturnType<typeof setInterval> | null> = {};

  constructor() {
    this.carregarLivrosDaApi();
  }

  ngOnDestroy(): void {
    for (const key of Object.keys(this.timers)) {
      this.stopAutoPlay(key);
    }
  }

  // Busca os livros reais do banco, pela api yomeru
  private carregarLivrosDaApi(): void {
    this.http.get<any[]>(`${environment.apiUrl}/livros`).subscribe({
      next: (docs) => {
        const livros = docs.map((doc) => this.livroService.mapearLivroDaApi(doc));
        this.montarPrateleiras(livros);
      },
      error: (erro) => console.error('Erro ao carregar prateleiras da api yomeru:', erro),
    });
  }

  // Separa os livros em prateleiras pela categoria
  private montarPrateleiras(livros: Livro[]): void {
    this.livrosPorId.clear();
    const separados = new Map<string, Livro[]>();
    const outros: Livro[] = [];

    for (const livro of livros) {
      this.livrosPorId.set(livro.id, livro);
      const categoria = (livro.categoria || '').toLowerCase();
      const grupo = GRUPOS.find((g) => categoria.includes(g.palavra));
      if (grupo) {
        const lista = separados.get(grupo.id) ?? [];
        lista.push(livro);
        separados.set(grupo.id, lista);
      } else {
        outros.push(livro);
      }
    }

    const resultado: PrateleiraItem[] = [];
    for (const grupo of GRUPOS) {
      const lista = separados.get(grupo.id) ?? [];
      if (lista.length > 0) {
        resultado.push(this.criarPrateleira(grupo.id, grupo.titulo, lista));
      }
    }
    if (outros.length > 0) {
      resultado.push(this.criarPrateleira('outros', 'Outros títulos', outros));
    }

    this.prateleiras = resultado;

    const inicio: Record<string, number> = {};
    for (const p of resultado) inicio[p.id] = 0;
    this.indices.set(inicio);

    for (const p of resultado) this.startAutoPlay(p.id);
    this.cdr.markForCheck();
  }

  // Converte os livros do site para o formato que o card do Arthur usa
  private criarPrateleira(id: string, titulo: string, livros: Livro[]): PrateleiraItem {
    return {
      id,
      titulo,
      linkTexto: 'Ver no catálogo',
      livros: livros.slice(0, this.livrosPorPrateleira).map((livro) => ({
        id: livro.id,
        titulo: livro.titulo,
        formato: livro.categoria,
        nota: 0,
        avaliacoes: 0,
        preco: Number(livro.preco),
        selo: (livro.estoque ?? 0) > 0 && (livro.estoque ?? 0) <= 5 ? 'Últimas unidades' : undefined,
        capa: livro.capa,
      })),
    };
  }

  totalPaginas(prateleira: PrateleiraItem): number {
    return Math.max(1, Math.ceil(prateleira.livros.length / this.itensPorPagina));
  }

  indiceAtual(id: string): number {
    return this.indices()[id] ?? 0;
  }

  next(prateleira: PrateleiraItem): void {
    const total = this.totalPaginas(prateleira);
    this.indices.update((atual) => ({
      ...atual,
      [prateleira.id]: ((atual[prateleira.id] ?? 0) + 1) % total,
    }));
    this.restartAutoPlay(prateleira.id);
  }

  prev(prateleira: PrateleiraItem): void {
    const total = this.totalPaginas(prateleira);
    this.indices.update((atual) => ({
      ...atual,
      [prateleira.id]: ((atual[prateleira.id] ?? 0) - 1 + total) % total,
    }));
    this.restartAutoPlay(prateleira.id);
  }

  goToPage(prateleiraId: string, pageIndex: number): void {
    this.indices.update((atual) => ({ ...atual, [prateleiraId]: pageIndex }));
    this.restartAutoPlay(prateleiraId);
  }

  startAutoPlay(prateleiraId: string): void {
    this.stopAutoPlay(prateleiraId);
    const item = this.prateleiras.find((p) => p.id === prateleiraId);
    if (!item) return;

    const total = this.totalPaginas(item);
    if (total <= 1) return;

    this.timers[prateleiraId] = setInterval(() => {
      this.indices.update((atual) => ({
        ...atual,
        [prateleiraId]: ((atual[prateleiraId] ?? 0) + 1) % total,
      }));
    }, 6000);
  }

  stopAutoPlay(prateleiraId: string): void {
    const t = this.timers[prateleiraId];
    if (t !== null && t !== undefined) {
      clearInterval(t);
      this.timers[prateleiraId] = null;
    }
  }

  private restartAutoPlay(prateleiraId: string): void {
    this.startAutoPlay(prateleiraId);
  }

  inteiro(preco: number): number {
    return Math.floor(preco);
  }

  centavos(preco: number): string {
    return Math.round((preco - Math.floor(preco)) * 100).toString().padStart(2, '0');
  }

  estrelasCheias(nota: number): number[] {
    return Array.from({ length: Math.round(nota) }, (_, i) => i);
  }

  estrelasVazias(nota: number): number[] {
    return Array.from({ length: Math.max(0, 5 - Math.round(nota)) }, (_, i) => i);
  }

  // Leva para a página do catálogo
  irParaCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }

  // Abre a página de detalhe do livro
  abrirLivro(livro: LivroVitrine): void {
    this.router.navigate(['/livro', livro.id]);
  }

  // Adiciona no carrinho de verdade (API), igual ao catálogo
  adicionar(livro: LivroVitrine): void {
    if (!localStorage.getItem(CHAVE_TOKEN)) {
      this.router.navigate(['/login']);
      return;
    }
    const completo = this.livrosPorId.get(livro.id);
    if (completo) {
      this.carrinhoService.adicionarAoCarrinho(completo);
    }
  }
}