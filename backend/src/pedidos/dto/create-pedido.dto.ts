import { IsIn } from 'class-validator';

// O front só manda a forma de pagamento. O resto o back calcula.
export class CreatePedidoDto {
  @IsIn(['credito', 'debito', 'pix'], {
    message: 'formaPagamento deve ser credito, debito ou pix',
  })
  formaPagamento: 'credito' | 'debito' | 'pix';
}