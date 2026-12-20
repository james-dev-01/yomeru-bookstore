import { IsIn } from 'class-validator';

export class AtualizarPagamentoDto {
  @IsIn(['cancelado'], {
    message: 'statusPagamento só pode ser "cancelado". O pagamento é confirmado pelo Mercado Pago.',
  })
  statusPagamento: 'cancelado';
}