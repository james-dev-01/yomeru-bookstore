import { Livro } from './livro.model';

export interface Pedido {
  id?: string; // _id do pedido na API (só existe com login)
  numero: string;
  itens: Livro[];
  subtotal: number;
  frete: number;
  total: number;
  data: Date;
  formaPagamento: 'credito' | 'debito' | 'pix';
}