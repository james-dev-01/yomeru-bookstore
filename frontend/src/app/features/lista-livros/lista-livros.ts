import { Component, inject, OnInit, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { SlicePipe } from '@angular/common';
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
  imports: [RouterLink, SlicePipe],
  templateUrl: './lista-livros.html',
  styleUrl: './lista-livros.css',
})
export class ListaLivrosComponent implements OnInit {
  livroService = inject(LivroService);
  favoritosService = inject(FavoritosService);
  private carrinhoService = inject(CarrinhoService);
  private authFacade = inject(AuthFacade);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  termoBusca = signal<string>('');     // o que está digitado na caixa
  termoAplicado = signal<string>('');  // a busca que está valendo (depois do Enter/Buscar)
  categoriaAtiva = signal<string>('Todas');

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
      .map((titulo) => ({
        titulo: `Prateleira • ${titulo}`,
        categoria: titulo,
        livros: agrupado.get(titulo)!,
      }));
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

    // Se vier ?q=algo na URL, já começa buscando
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const termo = params.get('q')?.trim() ?? '';
      this.termoBusca.set(termo);
      this.termoAplicado.set(termo);
      this.categoriaAtiva.set('Todas');
    });
  }

  private grupoDoLivro(livro: Livro): string {
    const categoria = (livro.categoria || '').toLowerCase();
    return GRUPOS.find((g) => categoria.includes(g.palavra))?.titulo ?? GRUPO_OUTROS;
  }

  selecionarCategoriaLocal(categoria: string): void {
    this.categoriaAtiva.set(categoria);
  }

  buscar() {
    this.termoAplicado.set(this.termoBusca().trim());
    this.categoriaAtiva.set('Todas');
  }

  limparBusca() {
    this.termoBusca.set('');
    this.termoAplicado.set('');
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