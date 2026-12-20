import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PagamentoService, StatusPagamento } from '../../core/services/pagamento.service';

type Situacao =
  | 'carregando'
  | 'aprovado'
  | 'processando'
  | 'recusado'
  | 'cancelado'
  | 'aguardando'
  | 'erro';

@Component({
  selector: 'app-pedido-status',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pedido-status.html',
  styleUrls: ['./pedido-status.css']
})
export class PedidoStatus implements OnInit {
  private route = inject(ActivatedRoute);
  private pagamentoService = inject(PagamentoService);

  pedidoId = '';
  status = signal<StatusPagamento | null>(null);
  carregando = signal(true);
  erro = signal('');
  abrindoPagamento = signal(false);

  // Traduz a resposta do back em uma "situação" para a tela
  situacao = computed<Situacao>(() => {
    if (this.carregando()) return 'carregando';
    if (this.erro()) return 'erro';

    const s = this.status();
    if (!s) return 'erro';
    if (s.statusPagamento === 'pago') return 'aprovado';
    if (s.statusPagamento === 'cancelado') return 'cancelado';

    switch (s.statusMercadoPago) {
      case 'in_process':
      case 'pending':
      case 'authorized':
        return 'processando';
      case 'rejected':
      case 'cancelled':
        return 'recusado';
      default:
        return 'aguardando'; // ainda não pagou
    }
  });

  ngOnInit() {
    // O id vem do endereço: /pedido/<id>
    // O "?pagamento=aprovado" do endereço é IGNORADO: quem decide é o back
    this.pedidoId = this.route.snapshot.paramMap.get('id') ?? '';
    this.verificar();
  }

  // Pergunta ao back (que pergunta ao Mercado Pago)
  verificar() {
    this.carregando.set(true);
    this.erro.set('');

    this.pagamentoService.verificarStatus(this.pedidoId).subscribe({
      next: (s) => {
        this.status.set(s);
        this.carregando.set(false);
      },
      error: (e) => {
        const msg = e?.error?.message;
        this.erro.set(
          Array.isArray(msg) ? msg.join(', ') : msg || 'Não foi possível consultar o pagamento.'
        );
        this.carregando.set(false);
      }
    });
  }

  // Cria um checkout novo e manda o cliente para o Mercado Pago de novo
  pagarNovamente() {
    if (this.abrindoPagamento()) return;
    this.abrindoPagamento.set(true);

    this.pagamentoService.criarCheckout(this.pedidoId).subscribe({
      next: (res) => {
        window.location.href = res.linkPagamento;
      },
      error: (e) => {
        this.abrindoPagamento.set(false);
        alert(e?.error?.message ?? 'Não foi possível abrir o Mercado Pago.');
      }
    });
  }
}