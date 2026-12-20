import { IsIn } from 'class-validator';

export class AtualizarPagamentoDto {
  @IsIn(['pago', 'cancelado'], {
    message: 'statusPagamento deve ser pago ou cancelado',
  })
  statusPagamento: 'pago' | 'cancelado';
}
