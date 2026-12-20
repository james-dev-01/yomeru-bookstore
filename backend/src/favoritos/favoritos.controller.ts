import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { FavoritosService } from './favoritos.service';
import { JwtAuthGuard, UsuarioDoToken } from '../auth/jwt-auth.guard';

type RequestComUsuario = Request & { user: UsuarioDoToken };

@Controller('favoritos')
@UseGuards(JwtAuthGuard) // todas as rotas daqui pedem login
export class FavoritosController {
  constructor(private readonly favoritosService: FavoritosService) {}

  @Get()
  listar(@Req() req: RequestComUsuario) {
    return this.favoritosService.listar(req.user.sub);
  }

  @Post(':livroId')
  adicionar(@Req() req: RequestComUsuario, @Param('livroId') livroId: string) {
    return this.favoritosService.adicionar(req.user.sub, livroId);
  }

  @Delete(':livroId')
  remover(@Req() req: RequestComUsuario, @Param('livroId') livroId: string) {
    return this.favoritosService.remover(req.user.sub, livroId);
  }
}