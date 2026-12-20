import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { PedidosService } from './pedidos.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { AtualizarPagamentoDto } from './dto/atualizar-pagamento.dto';
import { JwtAuthGuard, UsuarioDoToken } from '../auth/jwt-auth.guard';

type RequestComUsuario = Request & { user: UsuarioDoToken };

@Controller('pedidos')
@UseGuards(JwtAuthGuard) // todas as rotas daqui pedem login
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  criar(@Req() req: RequestComUsuario, @Body() dto: CreatePedidoDto) {
    return this.pedidosService.criar(req.user.sub, dto);
  }

  @Get()
  listar(@Req() req: RequestComUsuario) {
    return this.pedidosService.listar(req.user.sub);
  }

  @Get(':id')
  buscarUm(@Req() req: RequestComUsuario, @Param('id') id: string) {
    return this.pedidosService.buscarUm(req.user.sub, id);
  }

  @Patch(':id/pagamento')
  atualizarPagamento(
    @Req() req: RequestComUsuario,
    @Param('id') id: string,
    @Body() dto: AtualizarPagamentoDto,
  ) {
    return this.pedidosService.atualizarStatusPagamento(
      req.user.sub,
      id,
      dto.statusPagamento,
    );
  }
}
