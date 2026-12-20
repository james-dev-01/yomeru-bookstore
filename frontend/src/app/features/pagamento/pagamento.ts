import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { PagamentoService } from '../../core/services/pagamento.service';

type FormaPagamento = 'credito' | 'debito' | 'pix';

@Component({
  selector: 'app-pagamento',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagamento.html',
  styleUrls: ['./pagamento.css']
})
export class Pagamento implements OnInit {
  private carrinhoService = inject(CarrinhoService);
  private pagamentoService = inject(PagamentoService);
  private router = inject(Router);

  total = this.carrinhoService.total;
  formaSelecionada = signal<FormaPagamento | null>(null);
  enviando = signal(false); // evita clicar 2 vezes e criar 2 pedidos

  ngOnInit() {
    if (this.carrinhoService.itensCarrinho().length === 0) {
      this.router.navigate(['/carrinho']);
    }
  }

  selecionar(forma: FormaPagamento) {
    this.formaSelecionada.set(forma);
  }

  confirmarPagamento() {
    const forma = this.formaSelecionada();
    if (!forma || this.enviando()) return;

    this.enviando.set(true);
    this.carrinhoService.definirFormaPagamento(forma);

    // 1º cria o pedido na API
    this.carrinhoService.finalizarCompra().subscribe({
      next: (pedido) => {
        // Sem login não tem id: continua o jeito antigo
        if (!pedido.id) {
          this.enviando.set(false);
          this.router.navigate(['/pedido-confirmado']);
          return;
        }
        // 2º pede o link do Mercado Pago e manda o cliente para lá
        this.irParaMercadoPago(pedido.id);
      },
      error: (erro) => {
        this.enviando.set(false);
        this.mostrarErro(erro, 'Não foi possível finalizar a compra. Tente novamente.');
      }
    });
  }

  private irParaMercadoPago(pedidoId: string) {
    this.pagamentoService.criarCheckout(pedidoId).subscribe({
      next: (res) => {
        // Sai do nosso site e abre a página de pagamento do Mercado Pago
        window.location.href = res.linkPagamento;
      },
      error: (erro) => {
        this.enviando.set(false);
        // O pedido foi criado (pendente), só o Mercado Pago que falhou
        this.mostrarErro(erro, 'Seu pedido foi criado, mas não conseguimos abrir o Mercado Pago.');
        this.router.navigate(['/pedido-confirmado']);
      }
    });
  }

  private mostrarErro(erro: any, padrao: string) {
    const mensagem = erro?.error?.message ?? erro?.message;
    alert(Array.isArray(mensagem) ? mensagem.join(', ') : mensagem || padrao);
  }
}