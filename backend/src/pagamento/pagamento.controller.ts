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

  // 👇 NOVO: confere no Mercado Pago se o pedido foi pago
  @Get('status/:pedidoId')
  verificarPagamento(
    @Req() req: RequestComUsuario,
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pagamentoService.verificarPagamento(req.user.sub, pedidoId);
  }

  @Post('pix')
  criarPix(
    @Req() req: RequestComUsuario,
    @Body() body: { pedidoId: string },
  ) {
    return this.pagamentoService.criarPix(
      req.user.sub,
      req.user.email,
      body?.pedidoId,
    );
  }
}