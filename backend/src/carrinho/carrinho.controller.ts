import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { CarrinhoService } from './carrinho.service';
import { JwtAuthGuard, UsuarioDoToken } from '../auth/jwt-auth.guard';

type RequestComUsuario = Request & { user: UsuarioDoToken };

@Controller('carrinho')
@UseGuards(JwtAuthGuard) // todas as rotas daqui pedem login
export class CarrinhoController {
  constructor(private readonly carrinhoService: CarrinhoService) {}

  @Get()
  listar(@Req() req: RequestComUsuario) {
    return this.carrinhoService.listar(req.user.sub);
  }

  @Post(':livroId')
  adicionar(@Req() req: RequestComUsuario, @Param('livroId') livroId: string) {
    return this.carrinhoService.adicionar(req.user.sub, livroId);
  }

  @Delete(':livroId')
  removerUm(@Req() req: RequestComUsuario, @Param('livroId') livroId: string) {
    return this.carrinhoService.removerUm(req.user.sub, livroId);
  }

  @Delete()
  limpar(@Req() req: RequestComUsuario) {
    return this.carrinhoService.limpar(req.user.sub);
  }
}