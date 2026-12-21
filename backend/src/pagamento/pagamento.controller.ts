import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { PagamentoService } from './pagamento.service';
import { JwtAuthGuard, UsuarioDoToken } from '../auth/jwt-auth.guard';

type RequestComUsuario = Request & { user: UsuarioDoToken };

@Controller('pagamento')
@UseGuards(JwtAuthGuard) // só quem está logado
export class PagamentoController {
  constructor(private readonly pagamentoService: PagamentoService) {}

  // Checkout Pro: devolve o link de pagamento
  @Post('checkout')
  criarCheckout(
    @Req() req: RequestComUsuario,
    @Body() body: { pedidoId: string },
  ) {
    return this.pagamentoService.criarCheckout(req.user.sub, body?.pedidoId);
  }

  // Confere no Mercado Pago se o pedido foi pago
  @Get('status/:pedidoId')
  verificarPagamento(
    @Req() req: RequestComUsuario,
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pagamentoService.verificarPagamento(req.user.sub, pedidoId);
  }

  // Rota POST /pagamento/pix desligada: o Pix pela API de Payments
  // dá erro no sandbox do Mercado Pago. Usamos o Checkout Pro.
  // O método criarPix continua no service, caso precise no futuro.
}