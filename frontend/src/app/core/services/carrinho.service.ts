import { inject, Injectable, computed, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { map, Observable, of, throwError } from "rxjs";
import { Livro } from "../../models/livro.model";
import { Pedido } from "../../models/pedido.model";
import { environment } from "../../../environments/environment";
import { LivroService } from "../livro.service";

// Mesma chave que o auth.service.ts e o interceptor usam
const CHAVE_TOKEN = "yomeru_token";

@Injectable({
  providedIn: "root"
})
export class CarrinhoService {
  private http = inject(HttpClient);
  private livroService = inject(LivroService);
  private apiUrl = `${environment.apiUrl}/carrinho`;
  private readonly CHAVE_CARRINHO = 'yomeru_carrinho';

  itensCarrinho = signal<Livro[]>(this.recuperarCarrinho());
  ultimoPedido = signal<Pedido | null>(null);
  formaPagamento = signal<'credito' | 'debito' | 'pix' | null>(null);

  subtotal = computed(() => {
    return this.itensCarrinho().reduce((soma, livro) => soma + Number(livro.preco), 0);
  });

  frete = computed(() => {
    if (this.itensCarrinho().length === 0) return 0;
    return this.subtotal() >= 99.90 ? 0 : 12.90;
  });

  total = computed(() => {
    return this.subtotal() + this.frete();
  });

  valorParaFreteGratis = computed(() => {
    const falta = 99.90 - this.subtotal();
    return falta > 0 ? falta : 0;
  });

  constructor() {
    // Quando o site abre (ou dá F5), busca o carrinho salvo no banco
    this.carregarCarrinho();
  }

  // Busca o carrinho na API e junta com os livros do Google Books guardados no navegador
  carregarCarrinho() {
    if (!this.estaLogado()) return;

    this.http.get<{ livro: any; quantidade: number }[]>(this.apiUrl).subscribe({
      next: (itens) => {
        // { livro, quantidade: 2 } vira 2 cópias do livro na lista (formato que as telas usam)
        const livrosDoBanco: Livro[] = [];
        for (const item of itens) {
          const livro = this.livroService.mapearLivroDaApi(item.livro) as Livro;
          for (let i = 0; i < item.quantidade; i++) {
            livrosDoBanco.push(livro);
          }
        }

        // Livros do Google Books não vão para a API: continuam vindo do navegador
        const livrosDoGoogle = this.recuperarCarrinho().filter(l => !this.ehLivroDoBanco(l.id));

        this.itensCarrinho.set([...livrosDoBanco, ...livrosDoGoogle]);
        this.persistirCarrinho();
      },
      error: (erro) => console.error("Erro ao carregar carrinho:", erro)
    });
  }

  adicionarAoCarrinho(livro: Livro) {
    // 1. Mostra na tela na hora
    this.itensCarrinho.update(itensAtuais => [...itensAtuais, livro]);
    this.persistirCarrinho();

    // 2. Livro do Google Books ou usuário sem login: fica só no navegador
    if (!this.deveSalvarNaApi(livro.id)) return;

    // 3. Salva no banco. Se der erro (ex.: sem estoque), desfaz.
    this.http.post(`${this.apiUrl}/${livro.id}`, {}).subscribe({
      error: (erro) => {
        console.error("Erro ao adicionar ao carrinho:", erro);
        this.removerUltimaUnidade(livro.id);
        if (erro.status === 400) {
          alert(erro.error?.message ?? "Não foi possível adicionar esse livro.");
        }
      }
    });
  }

  removerDoCarrinho(index: number) {
    const livro = this.itensCarrinho()[index];
    if (!livro) return;
    const antes = this.itensCarrinho();

    // 1. Tira da tela na hora
    this.itensCarrinho.update(itens => itens.filter((_, i) => i !== index));
    this.persistirCarrinho();

    // 2. Livro do Google Books ou usuário sem login: fica só no navegador
    if (!this.deveSalvarNaApi(livro.id)) return;

    // 3. Tira 1 unidade no banco. Se der erro, devolve.
    this.http.delete(`${this.apiUrl}/${livro.id}`).subscribe({
      error: (erro) => {
        if (erro.status === 404) return; // já não estava no banco: tudo certo
        console.error("Erro ao remover do carrinho:", erro);
        this.itensCarrinho.set(antes);
        this.persistirCarrinho();
      }
    });
  }

  limparCarrinho() {
    this.itensCarrinho.set([]);
    this.persistirCarrinho();

    if (!this.estaLogado()) return;
    this.http.delete(this.apiUrl).subscribe({
      error: (erro) => console.error("Erro ao esvaziar carrinho:", erro)
    });
  }

  definirFormaPagamento(forma: 'credito' | 'debito' | 'pix') {
    this.formaPagamento.set(forma);
  }

  // Com login, o pedido é criado NA API (preço, frete e estoque são conferidos lá).
  // A tela precisa "esperar" a resposta, por isso devolve um Observable.
  finalizarCompra(): Observable<Pedido> {
    const forma = this.formaPagamento();

    if (!forma) {
      return throwError(() => new Error('Não é possível finalizar a compra sem uma forma de pagamento selecionada.'));
    }

    // Sem login: continua o jeito antigo, só no navegador
    if (!this.estaLogado()) {
      return of(this.finalizarCompraLocal(forma));
    }

    const livrosComprados = this.itensCarrinho().filter(l => this.ehLivroDoBanco(l.id));
    const livrosDoGoogle = this.itensCarrinho().filter(l => !this.ehLivroDoBanco(l.id));

    return this.http.post<any>(`${environment.apiUrl}/pedidos`, { formaPagamento: forma }).pipe(
      map((doc) => {
        // Traduz o pedido da API para o formato que a tela de confirmação usa
        const pedido: Pedido = {
          id: doc._id, // 👈 NOVO: precisamos dele para o Mercado Pago
          numero: doc.numero,
          itens: livrosComprados,
          subtotal: doc.subtotal,
          frete: doc.frete,
          total: doc.valorTotal,
          data: new Date(doc.dataPedido),
          formaPagamento: doc.formaPagamento,
        };

        this.ultimoPedido.set(pedido);
        // A API já esvaziou o carrinho no banco. Aqui só sobram os livros do Google Books.
        this.itensCarrinho.set(livrosDoGoogle);
        this.persistirCarrinho();
        this.formaPagamento.set(null);

        return pedido;
      })
    );
  }

  // O jeito antigo (sem login): o pedido só existe no navegador
  private finalizarCompraLocal(forma: 'credito' | 'debito' | 'pix'): Pedido {
    const pedido: Pedido = {
      numero: this.gerarNumeroPedido(),
      itens: this.itensCarrinho(),
      subtotal: this.subtotal(),
      frete: this.frete(),
      total: this.total(),
      data: new Date(),
      formaPagamento: forma,
    };

    this.ultimoPedido.set(pedido);
    this.limparCarrinho();
    this.formaPagamento.set(null);

    return pedido;
  }

  // Tira a última cópia de um livro da lista (usado para desfazer)
  private removerUltimaUnidade(livroId: string) {
    const itens = this.itensCarrinho();
    const posicao = itens.map(l => l.id).lastIndexOf(livroId);
    if (posicao === -1) return;
    this.itensCarrinho.set(itens.filter((_, i) => i !== posicao));
    this.persistirCarrinho();
  }

  private gerarNumeroPedido(): string {
    return 'YM-' + Date.now().toString().slice(-8);
  }

  private persistirCarrinho() {
    localStorage.setItem(this.CHAVE_CARRINHO, JSON.stringify(this.itensCarrinho()));
  }

  private recuperarCarrinho(): Livro[] {
    const dados = localStorage.getItem(this.CHAVE_CARRINHO);
    return dados ? JSON.parse(dados) : [];
  }

  private estaLogado(): boolean {
    return !!localStorage.getItem(CHAVE_TOKEN);
  }

  private ehLivroDoBanco(livroId: string): boolean {
    return /^[a-f0-9]{24}$/i.test(livroId);
  }

  // Só livros do banco e com login vão para a API
  private deveSalvarNaApi(livroId: string): boolean {
    return this.estaLogado() && this.ehLivroDoBanco(livroId);
  }
}