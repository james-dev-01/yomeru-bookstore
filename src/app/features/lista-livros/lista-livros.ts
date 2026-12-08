import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink, Router } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { LivroService } from '../../core/livro.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { FavoritosService } from '../../core/services/favoritos.service';
import { AuthFacade } from '../../core/facades/auth.facade';
import { Livro } from '../../models/livro.model';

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
  private destroyRef = inject(DestroyRef);

  termoBusca = signal<string>('');

  ngOnInit() {
    // A busca e o menu de categorias do header navegam para /catalogo?q=... ou ?lista=bestsellers.
    // Sem parâmetros, mostra a vitrine principal (comportamento anterior).
    this.router.routerState.root.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const termo = params.get('q')?.trim();
        if (params.get('lista') === 'bestsellers') {
          this.livroService.buscarBestSellers();
        } else if (termo) {
          this.termoBusca.set(termo);
          this.livroService.buscarLivrosDaApi(termo);
        } else {
          this.termoBusca.set('');
          this.livroService.buscarVitrinePrincipal();
        }
      });
  }

  buscar() {
    const termo = this.termoBusca().trim();
    if (termo) {
      this.livroService.buscarLivrosDaApi(termo);
    } else {
      this.livroService.buscarVitrinePrincipal();
    }
  }

  carregarBestSellers() {
    this.livroService.buscarBestSellers();
  }

  filtrarPorCategoria(categoria: string) {
    this.livroService.buscarLivrosDaApi('subject:' + categoria);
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