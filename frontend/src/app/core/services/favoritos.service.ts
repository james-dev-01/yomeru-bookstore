import { Injectable, signal, computed, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Livro } from "../../models/livro.model";
import { environment } from "../../../environments/environment";
import { LivroService } from "../livro.service";

// Mesma chave que o auth.service.ts e o interceptor usam
const CHAVE_TOKEN = "yomeru_token";

@Injectable({
  providedIn: "root"
})
export class FavoritosService {
  private http = inject(HttpClient);
  private livroService = inject(LivroService);
  private apiUrl = `${environment.apiUrl}/favoritos`;

  itensFavoritos = signal<Livro[]>([]);

  totalFavoritos = computed(() => this.itensFavoritos().length);

  constructor() {
    // Quando o site abre (ou dá F5), busca os favoritos salvos no banco
    this.carregarFavoritos();
  }

  // Busca na API os favoritos do usuário logado
  carregarFavoritos() {
    if (!this.estaLogado()) return;

    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (docs) => {
        const livros = docs.map(doc => this.livroService.mapearLivroDaApi(doc) as Livro);
        this.itensFavoritos.set(livros);
      },
      error: (erro) => console.error("Erro ao carregar favoritos:", erro)
    });
  }

  ehFavorito(livroId: string): boolean {
    return this.itensFavoritos().some(livro => livro.id === livroId);
  }

  alternarFavorito(livro: Livro) {
    if (this.ehFavorito(livro.id)) {
      this.removerFavorito(livro.id);
    } else {
      this.adicionarFavorito(livro);
    }
  }

  adicionarFavorito(livro: Livro) {
    if (this.ehFavorito(livro.id)) return;

    // 1. Mostra na tela na hora (não espera a API)
    this.itensFavoritos.update(itens => [...itens, livro]);

    // 2. Livro do Google Books ou usuário sem login: fica só na memória
    if (!this.deveSalvarNaApi(livro.id)) return;

    // 3. Salva no banco. Se der erro, desfaz o que mostrou na tela.
    this.http.post(`${this.apiUrl}/${livro.id}`, {}).subscribe({
      error: (erro) => {
        if (erro.status === 409) return; // já estava salvo: tudo certo
        console.error("Erro ao favoritar:", erro);
        this.itensFavoritos.update(itens => itens.filter(l => l.id !== livro.id));
      }
    });
  }

  removerFavorito(livroId: string) {
    const antes = this.itensFavoritos();

    // 1. Tira da tela na hora
    this.itensFavoritos.update(itens => itens.filter(l => l.id !== livroId));

    // 2. Livro do Google Books ou usuário sem login: fica só na memória
    if (!this.deveSalvarNaApi(livroId)) return;

    // 3. Remove do banco. Se der erro, devolve o livro para a tela.
    this.http.delete(`${this.apiUrl}/${livroId}`).subscribe({
      error: (erro) => {
        if (erro.status === 404) return; // já não estava salvo: tudo certo
        console.error("Erro ao remover favorito:", erro);
        this.itensFavoritos.set(antes);
      }
    });
  }

  // Limpa só a lista da tela (ex.: no logout). Não apaga nada do banco.
  limparFavoritos() {
    this.itensFavoritos.set([]);
  }

  private estaLogado(): boolean {
    return !!localStorage.getItem(CHAVE_TOKEN);
  }

  // Só livros do banco (id de 24 letras/números) e com login vão para a API
  private deveSalvarNaApi(livroId: string): boolean {
    return this.estaLogado() && /^[a-f0-9]{24}$/i.test(livroId);
  }
}