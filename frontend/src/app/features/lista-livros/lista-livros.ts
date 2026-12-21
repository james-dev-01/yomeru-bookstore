import { Component, inject, OnInit, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { LivroService } from '../../core/livro.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { FavoritosService } from '../../core/services/favoritos.service';
import { AuthFacade } from '../../core/facades/auth.facade';
import { Livro } from '../../models/livro.model';

export interface PrateleiraLivros {
  titulo: string;
  categoria: string;
  livros: Livro[];
}

// Mesma regra da página inicial: junta as categorias do banco em grupos
const GRUPOS = [
  { titulo: 'Manhwas', palavra: 'manhwa' },
  { titulo: 'Mangás', palavra: 'mang' },
  { titulo: 'Terror & Suspense', palavra: 'terror' },
  { titulo: 'Romance', palavra: 'romance' },
  { titulo: 'Tecnologia', palavra: 'tecnologia' },
];
const GRUPO_OUTROS = 'Outros títulos';

@Component({
  selector: 'app-lista-livros',
  standalone: true,
  imports: [],
  templateUrl: './lista-livros.html',
  // Usa o CSS do catálogo + o CSS das prateleiras da home (mesmo visual)
  styleUrls: ['./lista-livros.css', '../prateleiras/prateleiras.css'],
})
export class ListaLivrosComponent implements OnInit {
  livroService = inject(LivroService);
  favoritosService = inject(FavoritosService);
  private carrinhoService = inject(CarrinhoService);
  private authFacade = inject(AuthFacade);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  readonly itensPorPagina = 6;

  termoAplicado = signal<string>('');      // busca que veio do header (?q=...)
  categoriaAtiva = signal<string>('Todas');
  indices = signal<Record<string, number>>({}); // página atual de cada carrossel

  // Chips: "Todas" + os grupos que têm livros
  categoriasDisponiveis = computed(() => {
    const presentes = new Set(this.livroService.livros().map((l) => this.grupoDoLivro(l)));
    const ordem = [...GRUPOS.map((g) => g.titulo), GRUPO_OUTROS];
    return ['Todas', ...ordem.filter((t) => presentes.has(t))];
  });

  // Aplica o chip e a busca
  livrosFiltrados = computed(() => {
    const cat = this.categoriaAtiva();
    const termo = this.termoAplicado().toLowerCase();
    let itens = this.livroService.livros();

    if (cat !== 'Todas') {
      itens = itens.filter((l) => this.grupoDoLivro(l) === cat);
    }
    if (termo) {
      itens = itens.filter((l) =>
        [l.titulo, l.autor, l.categoria].some((campo) => (campo || '').toLowerCase().includes(termo)),
      );
    }
    return itens;
  });

  // Separa em prateleiras, na ordem dos grupos
  prateleiras = computed<PrateleiraLivros[]>(() => {
    const agrupado = new Map<string, Livro[]>();
    for (const livro of this.livrosFiltrados()) {
      const grupo = this.grupoDoLivro(livro);
      const lista = agrupado.get(grupo) ?? [];
      lista.push(livro);
      agrupado.set(grupo, lista);
    }
    const ordem = [...GRUPOS.map((g) => g.titulo), GRUPO_OUTROS];
    return ordem
      .filter((titulo) => agrupado.has(titulo))
      .map((titulo) => ({ titulo, categoria: titulo, livros: agrupado.get(titulo)! }));
  });

  tituloSecao = computed(() => {
    const termo = this.termoAplicado();
    if (termo) return `Resultados para: "${termo}"`;
    const cat = this.categoriaAtiva();
    return cat === 'Todas' ? '📚 Todos os livros' : `📚 ${cat}`;
  });

  ngOnInit() {
    // Sempre lê do nosso banco (api yomeru)
    this.livroService.buscarVitrinePrincipal();

    // A busca do header chega aqui como ?q=algo
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.termoAplicado.set(params.get('q')?.trim() ?? '');
      this.categoriaAtiva.set('Todas');
      this.indices.set({});
    });
  }

  private grupoDoLivro(livro: Livro): string {
    const categoria = (livro.categoria || '').toLowerCase();
    return GRUPOS.find((g) => categoria.includes(g.palavra))?.titulo ?? GRUPO_OUTROS;
  }

  selecionarCategoriaLocal(categoria: string): void {
    this.categoriaAtiva.set(categoria);
    this.indices.set({}); // volta todos os carrosséis para a página 1
  }

  limparBusca() {
    this.router.navigate(['/catalogo']);
  }

  // ---------- Carrossel (setas e bolinhas) ----------
  totalPaginas(p: PrateleiraLivros): number {
    return Math.max(1, Math.ceil(p.livros.length / this.itensPorPagina));
  }

  indiceAtual(p: PrateleiraLivros): number {
    const idx = this.indices()[p.categoria] ?? 0;
    return Math.min(idx, this.totalPaginas(p) - 1);
  }

  next(p: PrateleiraLivros): void {
    const total = this.totalPaginas(p);
    this.indices.update((a) => ({ ...a, [p.categoria]: (this.indiceAtual(p) + 1) % total }));
  }

  prev(p: PrateleiraLivros): void {
    const total = this.totalPaginas(p);
    this.indices.update((a) => ({ ...a, [p.categoria]: (this.indiceAtual(p) - 1 + total) % total }));
  }

  goToPage(p: PrateleiraLivros, pagina: number): void {
    this.indices.update((a) => ({ ...a, [p.categoria]: pagina }));
  }

  // ---------- Preço no estilo R$ 45,90 ----------
  inteiro(preco: string | number): number {
    return Math.floor(Number(preco));
  }

  centavos(preco: string | number): string {
    const n = Number(preco);
    return Math.round((n - Math.floor(n)) * 100).toString().padStart(2, '0');
  }

  // ---------- Ações ----------
  abrirLivro(livro: Livro): void {
    this.router.navigate(['/livro', livro.id]);
  }

  adicionarNoCarrinho(livro: Livro) {
    if (!this.authFacade.usuarioEstaLogado()) {
      this.router.navigate(['/login']);
      return;
    }
    this.carrinhoService.adicionarAoCarrinho(livro);
  }

  alternarFavorito(livro: Livro) {
    if (!this.authFacade.usuarioEstaLogado()) {
      this.router.navigate(['/login']);
      return;
    }
    this.favoritosService.alternarFavorito(livro);
  }
}