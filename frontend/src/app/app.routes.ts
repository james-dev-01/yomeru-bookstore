import { Routes } from '@angular/router';
import { ListaLivrosComponent } from './features/lista-livros/lista-livros';
import { CarrinhoComponent } from './features/carrinho/carrinho';
import { LivroDetalheComponent } from './features/livro-detalhe/livro-detalhe';
import { Sobre } from './features/sobre/sobre';
import { PedidoConfirmado } from './features/pedido-confirmado/pedido-confirmado';
import { Admin } from './features/admin/admin';
import { AcessoNegado } from './features/acesso-negado/acesso-negado';
import { Login } from './features/login/login';
import { Home } from './features/home/home';
import { Favoritos } from './features/favoritos/favoritos';
import { Perfil } from './features/perfil/perfil';
import { Pagamento } from './features/pagamento/pagamento';
import { PedidoStatus } from './features/pedido-status/pedido-status';
import { NaoEncontrado } from './features/nao-encontrado/nao-encontrado';
import { authGuard } from './core/auth-guard';
import { adminGuard } from './core/admin-guard';

export const routes: Routes = [
  // Página inicial: hero + prateleiras (do Arthur)
  { path: '', component: Home },
  { path: 'catalogo', component: ListaLivrosComponent },
  { path: 'login', component: Login },
  { path: 'carrinho', component: CarrinhoComponent, canActivate: [authGuard] },
  { path: 'pagamento', component: Pagamento, canActivate: [authGuard] },
  { path: 'favoritos', component: Favoritos, canActivate: [authGuard] },
  { path: 'livro/:id', component: LivroDetalheComponent },
  { path: 'sobre', component: Sobre },
  { path: 'perfil', component: Perfil, canActivate: [authGuard] },
  { path: 'pedido-confirmado', component: PedidoConfirmado, canActivate: [authGuard] },
  // Volta do Mercado Pago: mostra o status do pagamento do pedido
  { path: 'pedido/:id', component: PedidoStatus, canActivate: [authGuard] },
  { path: 'admin', component: Admin, canActivate: [adminGuard] },
  { path: 'acesso-negado', component: AcessoNegado },
  { path: '**', component: NaoEncontrado }
];