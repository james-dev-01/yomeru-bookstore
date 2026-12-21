import { Component, inject, computed, signal, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { FavoritosService } from '../../core/services/favoritos.service';
import { AuthFacade } from '../../core/facades/auth.facade';
import type { TemaSite } from '../../app';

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

  // Recebe o tema do app e avisa o app quando o botão ☀️/🌙 é clicado
  tema = input<TemaSite>('noite');
  alternarTema = output<void>();

  quantidadedeItens = computed(() => this.carrinhoService.itensCarrinho().length);
  quantidadeFavoritos = computed(() => this.favoritosService.itensFavoritos().length);

  // Converte o Observable da facade num Signal, pra usar direto no HTML
  usuarioLogado = toSignal(this.authFacade.usuario$, { initialValue: null });

  termoBusca = signal<string>('');

  // Faixa de categorias: busca entre os livros do nosso banco (?q=...)
  categorias = [
    { rotulo: 'Todas as Prateleiras', params: {} },
    { rotulo: 'Manhwas', params: { q: 'manhwa' } },
    { rotulo: 'Mangás', params: { q: 'mangá' } },
    { rotulo: 'Terror & Suspense', params: { q: 'terror' } },
    { rotulo: 'Romance', params: { q: 'romance' } },
    { rotulo: 'Tecnologia', params: { q: 'tecnologia' } },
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