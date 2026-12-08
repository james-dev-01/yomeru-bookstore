import { Component, inject, computed, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { FavoritosService } from '../../core/services/favoritos.service';
import { AuthFacade } from '../../core/facades/auth.facade';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class HeaderComponent {
  private carrinhoService = inject(CarrinhoService);
  private favoritosService = inject(FavoritosService);
  private authFacade = inject(AuthFacade);
  private router = inject(Router);

  quantidadedeItens = computed(() => {
    return this.carrinhoService.itensCarrinho().length;
  });

  quantidadeFavoritos = computed(() => {
    return this.favoritosService.itensFavoritos().length;
  });

  // Converte o Observable da facade num Signal, pra usar
  // direto no HTML sem precisar de "async pipe"
  usuarioLogado = toSignal(this.authFacade.usuario$, { initialValue: null });

  termoBusca = signal<string>('');

  // Categorias do menu. Os parâmetros são lidos pelo catálogo (lista-livros).
  categorias = [
    { rotulo: 'Lançamentos', params: { q: 'lançamentos' } },
    { rotulo: 'Mais Vendidos', params: { lista: 'bestsellers' } },
    { rotulo: 'Mangás & Manhwas', params: { q: 'subject:manga' } },
    { rotulo: 'HQs & Comics', params: { q: 'subject:comics' } },
    { rotulo: 'Ficção & Fantasia', params: { q: 'subject:fantasy' } },
    { rotulo: 'Box & Coleções', params: { q: 'box set' } },
    { rotulo: 'Ofertas', params: {} },
  ];

  buscar(evento: Event): void {
    evento.preventDefault();
    const termo = this.termoBusca().trim();
    this.router.navigate(['/catalogo'], { queryParams: termo ? { q: termo } : {} });
  }

  sair(): void {
    this.authFacade.sair();
    this.router.navigate(['/login']);
  }
}