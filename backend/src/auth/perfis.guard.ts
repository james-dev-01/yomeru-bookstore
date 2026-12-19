import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PERFIS_KEY } from './perfis.decorator';
import { UsuarioDoToken } from './jwt-auth.guard';

@Injectable()
export class PerfisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Lê o "bilhete" @Perfis(...) que está na rota
    const perfisPermitidos = this.reflector.getAllAndOverride<string[]>(
      PERFIS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Rota sem bilhete: não exige perfil nenhum
    if (!perfisPermitidos || perfisPermitidos.length === 0) {
      return true;
    }

    // 2. Pega o usuário que o porteiro do crachá (JwtAuthGuard) deixou no pedido
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioDoToken }>();
    const perfil = request.user?.perfil;

    // 3. Confere se o perfil dele está na lista do bilhete
    if (!perfil || !perfisPermitidos.includes(perfil)) {
      throw new ForbiddenException('Você não tem permissão para fazer isso');
    }

    return true;
  }
}