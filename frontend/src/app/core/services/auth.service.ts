import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';

export interface Usuario {
  nome: string;
  email: string;
  avatar: string;
  provider: 'google' | 'facebook' | 'email';
  role: 'user' | 'admin';
}

// O que a API devolve no POST /auth/login
interface RespostaLogin {
  access_token: string;
}

// O que vem "escrito" dentro do token (o backend coloca isso no payload)
interface DadosDoToken {
  sub: string;
  email: string;
  perfil: 'cliente' | 'admin';
}

// Endereço do backend NestJS (depois, no deploy, isso muda)
const API_URL = 'http://localhost:3000';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly CHAVE_STORAGE = 'yomeru_usuario';
  private readonly CHAVE_TOKEN = 'yomeru_token';

  private usuarioAtual$ = new BehaviorSubject<Usuario | null>(this.recuperarDoStorage());

  get usuario$(): Observable<Usuario | null> {
    return this.usuarioAtual$.asObservable();
  }

  // ===== LOGIN DE VERDADE (chama a API) =====
  loginComEmailSenha(email: string, senha: string): Observable<Usuario> {
    return this.http
      .post<RespostaLogin>(`${API_URL}/auth/login`, { email, senha })
      .pipe(
        map(resposta => {
          localStorage.setItem(this.CHAVE_TOKEN, resposta.access_token);
          return this.montarUsuarioDoToken(resposta.access_token);
        }),
        tap(usuario => this.definirUsuario(usuario))
      );
  }

  // O "crachá". Vamos usar no passo 5 para mandar junto nas rotas protegidas.
  getToken(): string | null {
    return localStorage.getItem(this.CHAVE_TOKEN);
  }

  // ===== AINDA SIMULADOS (o backend não tem Google/Facebook) =====
  loginComGoogle(): Observable<Usuario> {
    const usuarioFake: Usuario = {
      nome: 'Conta Google',
      email: 'usuario@gmail.com',
      avatar: 'https://ui-avatars.com/api/?name=Conta+Google&background=00E676&color=0B0E14',
      provider: 'google',
      role: 'user'
    };

    return of(usuarioFake).pipe(
      delay(800),
      tap(usuario => this.definirUsuario(usuario))
    );
  }

  loginComFacebook(): Observable<Usuario> {
    const usuarioFake: Usuario = {
      nome: 'Conta Facebook',
      email: 'usuario@facebook.com',
      avatar: 'https://ui-avatars.com/api/?name=Conta+Facebook&background=1877F2&color=fff',
      provider: 'facebook',
      role: 'user'
    };

    return of(usuarioFake).pipe(
      delay(800),
      tap(usuario => this.definirUsuario(usuario))
    );
  }

  // TEMPORÁRIO: vamos apagar depois de ver se o facade usa este método
  loginComoAdmin(): Observable<Usuario> {
    const usuarioAdmin: Usuario = {
      nome: 'Admin Yomeru',
      email: 'admin@yomeru.com',
      avatar: 'https://ui-avatars.com/api/?name=Admin&background=6366F1&color=fff',
      provider: 'google',
      role: 'admin'
    };

    return of(usuarioAdmin).pipe(
      delay(500),
      tap(usuario => this.definirUsuario(usuario))
    );
  }

  // ===== RESTO (igual ao que já existia) =====
  logout(): void {
    localStorage.removeItem(this.CHAVE_STORAGE);
    localStorage.removeItem(this.CHAVE_TOKEN);
    this.usuarioAtual$.next(null);
  }

  estaLogado(): boolean {
    return this.usuarioAtual$.value !== null;
  }

  ehAdmin(): boolean {
    return this.usuarioAtual$.value?.role === 'admin';
  }

  getUsuarioAtual(): Usuario | null {
    return this.usuarioAtual$.value;
  }

  atualizarPerfil(dados: Partial<Pick<Usuario, 'nome' | 'avatar'>>): void {
    const atual = this.usuarioAtual$.value;
    if (!atual) return;

    const atualizado: Usuario = { ...atual, ...dados };
    this.definirUsuario(atualizado);
  }

  // ===== AJUDANTES =====

  // Lê o "meio" do token (ele tem 3 partes separadas por ponto)
  private lerToken(token: string): DadosDoToken {
    const meio = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(meio));
  }

  // Transforma o token no formato de Usuario que as telas já usam
  private montarUsuarioDoToken(token: string): Usuario {
    const dados = this.lerToken(token);
    const nome = dados.email.split('@')[0];

    return {
      nome,
      email: dados.email,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(nome)}&background=00E676&color=0B0E14`,
      provider: 'email',
      role: dados.perfil === 'admin' ? 'admin' : 'user'
    };
  }

  private definirUsuario(usuario: Usuario): void {
    localStorage.setItem(this.CHAVE_STORAGE, JSON.stringify(usuario));
    this.usuarioAtual$.next(usuario);
  }

  private recuperarDoStorage(): Usuario | null {
    const dados = localStorage.getItem(this.CHAVE_STORAGE);
    return dados ? JSON.parse(dados) : null;
  }
}