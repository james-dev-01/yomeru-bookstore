import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// O que o back devolve no POST /pagamento/checkout
export interface CheckoutResposta {
  pedidoId: string;
  numero: string;
  valorTotal: number;
  preferenciaId: string;
  linkPagamento: string;
}

// O que o back devolve no GET /pagamento/status/:pedidoId
export interface StatusPagamento {
  pedidoId: string;
  numero: string;
  valorTotal: number;
  statusPagamento: 'pendente' | 'pago' | 'cancelado';
  statusMercadoPago: string | null;
  pagamentoId: string | null;
}

@Injectable({ providedIn: 'root' })
export class PagamentoService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/pagamento`;

  // Pede ao back o link do Mercado Pago (o token vai pelo interceptor)
  criarCheckout(pedidoId: string): Observable<CheckoutResposta> {
    return this.http.post<CheckoutResposta>(`${this.apiUrl}/checkout`, { pedidoId });
  }

  // Pergunta ao back se o pedido já foi pago
  verificarStatus(pedidoId: string): Observable<StatusPagamento> {
    return this.http.get<StatusPagamento>(`${this.apiUrl}/status/${pedidoId}`);
  }
}