import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

// O que vem "escrito" dentro do token (o mesmo que o login coloca)
export interface UsuarioDoToken {
  sub: string;
  email: string;
  perfil: 'cliente' | 'admin';
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioDoToken }>();

    const token = this.pegarToken(request);
    if (!token) {
      throw new UnauthorizedException('Faça login para continuar');
    }

    try {
      // Confere se o token foi criado com o nosso JWT_SECRET e se não venceu
      request.user = await this.jwtService.verifyAsync<UsuarioDoToken>(token);
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }

    return true;
  }

  // O token chega no cabeçalho assim: "Authorization: Bearer eyJ..."
  private pegarToken(request: Request): string | undefined {
    const [tipo, token] = request.headers.authorization?.split(' ') ?? [];
    return tipo === 'Bearer' ? token : undefined;
  }
}