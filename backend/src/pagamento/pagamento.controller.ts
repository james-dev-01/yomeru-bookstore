import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { PagamentoService } from './pagamento.service';
import { JwtAuthGuard, UsuarioDoToken } from '../auth/jwt-auth.guard';

type RequestComUsuario = Request & { user: UsuarioDoToken };

@Controller('pagamento')
@UseGuards(JwtAuthGuard) // só quem está logado pode pagar
export class PagamentoController {
  constructor(private readonly pagamentoService: PagamentoService) {}

  // 👇 NOVO: Checkout Pro
  @Post('checkout')
  criarCheckout(
    @Req() req: RequestComUsuario,
    @Body() body: { pedidoId: string },
  ) {
    return this.pagamentoService.criarCheckout(req.user.sub, body?.pedidoId);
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