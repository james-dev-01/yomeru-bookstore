import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const jaExiste = await this.usersService.buscarPorEmail(dto.email);
    if (jaExiste) {
      throw new ConflictException('Email já cadastrado');
    }

    const senhaHash = await bcrypt.hash(dto.senha, 10);

    const user = await this.usersService.criar({
      nome: dto.nome,
      email: dto.email,
      senha: senhaHash,
    });

    // Devolve só o que pode aparecer. A senha nunca sai daqui.
    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.buscarPorEmail(dto.email);

    // Mesma mensagem para "email não existe" e "senha errada",
    // assim ninguém descobre quais emails estão cadastrados.
    const senhaCorreta =
      user && (await bcrypt.compare(dto.senha, user.senha));
    if (!user || !senhaCorreta) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const payload = { sub: user.id, email: user.email, perfil: user.perfil };

    return { access_token: await this.jwtService.signAsync(payload) };
  }
}