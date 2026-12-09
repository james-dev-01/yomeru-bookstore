import { Component, signal, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface LivroVitrine {
  id: string;
  titulo: string;
  formato: string;
  nota: number;
  avaliacoes: number;
  preco: number;
  precoAntigo?: number;
  selo?: string;
  capa: string;
}

export interface PrateleiraItem {
  id: string;
  titulo: string;
  linkTexto: string;
  livros: LivroVitrine[];
}

interface BaseLivro {
  titulo: string;
  formato: string;
  nota: number;
  avaliacoes: number;
  preco: number;
  corFundo: string;
  corDestaque: string;
  capa?: string;
}

@Component({
  selector: 'app-prateleiras',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './prateleiras.html',
  styleUrl: './prateleiras.css',
})
export class Prateleiras implements OnDestroy {
  readonly itensPorPagina = 6;
  readonly livrosPorPrateleira = 12;

  private readonly catalogoVariado: BaseLivro[] = [
    // Manhwas & Webtoons
    { titulo: 'Solo Leveling Vol. 1', formato: 'Edição Física', nota: 4.9, avaliacoes: 412, preco: 59.9, corFundo: '#1e1b4b', corDestaque: '#818cf8', capa: 'https://m.media-amazon.com/images/I/61EYZ1S4tCL.jpg' },
    { titulo: 'Tower of God Vol. 1', formato: 'Edição Física', nota: 4.8, avaliacoes: 198, preco: 54.9, corFundo: '#172554', corDestaque: '#60a5fa', capa: 'https://m.media-amazon.com/images/I/61z+k1oFUsS.jpg' },
    { titulo: 'Omniscient Reader Vol. 1', formato: 'Edição Física', nota: 4.9, avaliacoes: 505, preco: 64.9, corFundo: '#0f172a', corDestaque: '#38bdf8', capa: 'https://m.media-amazon.com/images/I/81gCLhTaWUL.jpg' },
    { titulo: 'The Beginning After The End', formato: 'Edição Física', nota: 4.7, avaliacoes: 154, preco: 62.9, corFundo: '#14532d', corDestaque: '#4ade80', capa: 'https://m.media-amazon.com/images/I/81FoJAa2vJL.jpg' },
    { titulo: 'Noblesse Vol. 1', formato: 'Edição Física', nota: 4.6, avaliacoes: 89, preco: 57.9, corFundo: '#450a0a', corDestaque: '#f87171', capa: 'https://m.media-amazon.com/images/I/81wGbUNfTXL.jpg' },
    { titulo: 'Sweet Home Vol. 1', formato: 'Edição Física', nota: 4.8, avaliacoes: 276, preco: 58.9, corFundo: '#18181b', corDestaque: '#fb7185', capa: 'https://m.media-amazon.com/images/I/61dBu4JdleL.jpg' },
    { titulo: 'Eleceed Vol. 1', formato: 'Edição Física', nota: 4.9, avaliacoes: 184, preco: 55.9, corFundo: '#083344', corDestaque: '#22d3ee', capa: 'https://m.media-amazon.com/images/I/81C7JdqGstL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Tomb Raider King Vol. 1', formato: 'Edição Física', nota: 4.7, avaliacoes: 132, preco: 53.9, corFundo: '#27272a', corDestaque: '#facc15', capa:'https://m.media-amazon.com/images/I/917Mp5NpvcL.jpg' },

    // Mangás
    { titulo: 'Demon Slayer Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 870, preco: 38.9, corFundo: '#064e3b', corDestaque: '#34d399', capa: 'https://m.media-amazon.com/images/I/71oZmNhST-L._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Jujutsu Kaisen Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 950, preco: 37.9, corFundo: '#1e1b4b', corDestaque: '#a78bfa', capa: 'https://http2.mlstatic.com/D_NQ_NP_978040-MLU50423597035_062022-O.webp' },
    { titulo: 'Frieren e a Jornada para o Além', formato: 'Mangá', nota: 4.9, avaliacoes: 715, preco: 42.9, corFundo: '#172554', corDestaque: '#93c5fd', capa: 'https://m.media-amazon.com/images/I/71t11qhOQVL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Chainsaw Man Vol. 1', formato: 'Mangá', nota: 4.8, avaliacoes: 640, preco: 39.9, corFundo: '#4c0519', corDestaque: '#fb7185', capa: 'https://m.media-amazon.com/images/I/71QS2yNxhoL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'One Piece Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 1120, preco: 37.9, corFundo: '#431407', corDestaque: '#fb923c', capa: 'https://m.media-amazon.com/images/I/716EGgqzyOL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Vagabond Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 590, preco: 46.9, corFundo: '#292524', corDestaque: '#e7e5e4', capa: 'https://m.media-amazon.com/images/I/91+9dLuElKL.jpg' },
    { titulo: 'Monster Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 480, preco: 48.9, corFundo: '#1c1917', corDestaque: '#a8a29e', capa: 'https://m.media-amazon.com/images/I/81VI6wwVzVL.jpg' },
    { titulo: 'Vinland Saga Vol. 1', formato: 'Mangá', nota: 4.9, avaliacoes: 530, preco: 47.9, corFundo: '#0f172a', corDestaque: '#7dd3fc', capa: 'https://m.media-amazon.com/images/I/91+Qs9DaFZL.jpg' },

    // Terror & Suspense
    { titulo: 'Uzumaki', formato: 'Capa Dura', nota: 4.8, avaliacoes: 620, preco: 79.9, corFundo: '#18181b', corDestaque: '#f87171', capa: 'https://m.media-amazon.com/images/I/81CfbcFFyHL.jpg' },
    { titulo: 'Drácula', formato: 'Capa Dura', nota: 4.7, avaliacoes: 530, preco: 54.9, corFundo: '#450a0a', corDestaque: '#fca5a5', capa: 'https://m.media-amazon.com/images/I/61MgodE1s0L.jpg' },
    { titulo: 'It: A Coisa', formato: 'Capa Comum', nota: 4.9, avaliacoes: 1340, preco: 89.9, corFundo: '#240707', corDestaque: '#ef4444', capa: 'https://m.media-amazon.com/images/I/91g9Dvtf+jL.jpg' },
    { titulo: 'O Chamado de Cthulhu', formato: 'Capa Dura', nota: 4.7, avaliacoes: 540, preco: 49.9, corFundo: '#090d16', corDestaque: '#5eead4', capa: 'https://m.media-amazon.com/images/I/71sW9BEbAlL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'O Iluminado', formato: 'Capa Comum', nota: 4.8, avaliacoes: 810, preco: 64.9, corFundo: '#1c1917', corDestaque: '#fbbf24', capa: 'https://m.media-amazon.com/images/I/81Q+pJi4NjL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Frankenstein', formato: 'Capa Dura', nota: 4.7, avaliacoes: 460, preco: 46.9, corFundo: '#111827', corDestaque: '#9ca3af', capa: 'https://darkside.vtexassets.com/arquivos/ids/168084/94-frankenstein-ou-o-prometeu-moderno.jpg?v=636802548559600000' },
    { titulo: 'A Assombração da Casa da Colina', formato: 'Capa Comum', nota: 4.6, avaliacoes: 375, preco: 45.9, corFundo: '#1e1b4b', corDestaque: '#c4b5fd', capa: 'https://m.media-amazon.com/images/I/81T8UStK1XS.jpg' },
    { titulo: 'Noites Brancas', formato: 'Capa Comum', nota: 4.8, avaliacoes: 690, preco: 34.9, corFundo: '#0f172a', corDestaque: '#cbd5e1', capa: 'https://m.media-amazon.com/images/I/7143D7foVmL.jpg' },

    // Romance & Contemporâneo
    { titulo: 'Orgulho e Preconceito', formato: 'Capa Dura', nota: 4.8, avaliacoes: 890, preco: 49.9, corFundo: '#31102f', corDestaque: '#f472b6', capa: 'https://m.media-amazon.com/images/I/719esIW3D7L.jpg' },
    { titulo: 'A Hipótese do Amor', formato: 'Capa Comum', nota: 4.7, avaliacoes: 1290, preco: 44.9, corFundo: '#4a044e', corDestaque: '#e879f9', capa: 'https://m.media-amazon.com/images/I/71XYN4v3HEL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'É Assim Que Acaba', formato: 'Capa Comum', nota: 4.7, avaliacoes: 2150, preco: 54.9, corFundo: '#500724', corDestaque: '#fb7185', capa: 'https://m.media-amazon.com/images/I/91r5G8RxqfL.jpg' },
    { titulo: 'A Culpa é das Estrelas', formato: 'Capa Comum', nota: 4.8, avaliacoes: 1780, preco: 39.9, corFundo: '#0c4a6e', corDestaque: '#38bdf8', capa: 'https://m.media-amazon.com/images/I/517OqD31evL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Apaixonada', formato: 'Capa Comum', nota: 4.6, avaliacoes: 340, preco: 41.9, corFundo: '#4c0519', corDestaque: '#fda4af', capa: 'https://m.media-amazon.com/images/I/81y65R9x7QL._UF1000,1000_QL80_.jpg' },
    { titulo: 'O Morro dos Ventos Uivantes', formato: 'Capa Dura', nota: 4.7, avaliacoes: 640, preco: 47.9, corFundo: '#1f2937', corDestaque: '#d1d5db', capa: 'https://m.media-amazon.com/images/I/71lqmkoeosL.jpg' },
    { titulo: 'Cem Anos de Solidão', formato: 'Capa Comum', nota: 4.9, avaliacoes: 920, preco: 69.9, corFundo: '#422006', corDestaque: '#facc15', capa: 'https://m.media-amazon.com/images/I/817esPahlrL.jpg' },
    { titulo: 'Me Chame Pelo Seu Nome', formato: 'Capa Comum', nota: 4.7, avaliacoes: 510, preco: 43.9, corFundo: '#164e63', corDestaque: '#67e8f9', capa: 'https://m.media-amazon.com/images/I/71Qknx5yIqL._UF1000,1000_QL80_.jpg' },

    // Tecnologia, Programação & Engenharia
    { titulo: 'Clean Code', formato: 'Capa Comum', nota: 4.9, avaliacoes: 980, preco: 94.9, corFundo: '#022c22', corDestaque: '#34d399', capa: 'https://m.media-amazon.com/images/I/81Rnac2Fq+L._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Arquitetura Limpa', formato: 'Capa Comum', nota: 4.8, avaliacoes: 430, preco: 84.9, corFundo: '#0f172a', corDestaque: '#38bdf8', capa: 'https://m.media-amazon.com/images/I/815d9tE7jSL.jpg' },
    { titulo: 'Algoritmos: Teoria e Prática', formato: 'Capa Comum', nota: 4.8, avaliacoes: 320, preco: 119.9, corFundo: '#172554', corDestaque: '#60a5fa', capa: 'https://m.media-amazon.com/images/I/817pJNbxSXL.jpg' },
    { titulo: 'JavaScript: O Guia Definitivo', formato: 'Capa Comum', nota: 4.8, avaliacoes: 610, preco: 109.9, corFundo: '#422006', corDestaque: '#facc15', capa: 'https://m.media-amazon.com/images/I/71gxeMrv7KL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Design Patterns', formato: 'Capa Comum', nota: 4.7, avaliacoes: 405, preco: 99.9, corFundo: '#1e1b4b', corDestaque: '#818cf8', capa: 'https://m.media-amazon.com/images/I/51nL96Abi1L._UF1000,1000_QL80_.jpg' },
    { titulo: 'O Programador Pragmático', formato: 'Capa Comum', nota: 4.9, avaliacoes: 575, preco: 92.9, corFundo: '#064e3b', corDestaque: '#6ee7b7', capa: 'https://m.media-amazon.com/images/I/61hewOW+8zL._UF1000,1000_QL80_.jpg' },
    { titulo: 'Refatoração', formato: 'Capa Comum', nota: 4.8, avaliacoes: 285, preco: 97.9, corFundo: '#111827', corDestaque: '#a78bfa' , capa:'https://m.media-amazon.com/images/I/81sTm5M7wjL.jpg'},
    { titulo: 'Engenharia de Produção: Fundamentos', formato: 'Capa Comum', nota: 4.7, avaliacoes: 210, preco: 88.9, corFundo: '#1e293b', corDestaque: '#94a3b8' , capa:'https://m.media-amazon.com/images/I/71VvfadKNIL._UF1000,1000_QL80_.jpg' }, 

    // Fantasia, Ficção & Clássicos
    { titulo: 'O Hobbit', formato: 'Capa Dura', nota: 4.9, avaliacoes: 1540, preco: 59.9, corFundo: '#14532d', corDestaque: '#86efac', capa: 'https://m.media-amazon.com/images/I/91M9xPIf10L._AC_UF1000,1000_QL80_.jpg' },
    { titulo: '1984', formato: 'Capa Comum', nota: 4.9, avaliacoes: 1890, preco: 39.9, corFundo: '#18181b', corDestaque: '#e4e4e7', capa: 'https://m.media-amazon.com/images/I/61t0bwt1s3L._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Admirável Mundo Novo', formato: 'Capa Comum', nota: 4.7, avaliacoes: 760, preco: 42.9, corFundo: '#083344', corDestaque: '#67e8f9', capa: 'https://m.media-amazon.com/images/I/61hOp6UFvCL.jpg' },
    { titulo: 'Duna', formato: 'Capa Dura', nota: 4.9, avaliacoes: 1620, preco: 74.9, corFundo: '#451a03', corDestaque: '#fbbf24', capa: 'https://m.media-amazon.com/images/I/81zN7udGRUL._AC_UF1000,1000_QL80_.jpg' },
    { titulo: 'Fahrenheit 451', formato: 'Capa Comum', nota: 4.8, avaliacoes: 830, preco: 38.9, corFundo: '#431407', corDestaque: '#f97316', capa: 'https://m.media-amazon.com/images/I/51tAD6LyZ-L.jpg' },
    { titulo: 'A Metamorfose', formato: 'Capa Dura', nota: 4.8, avaliacoes: 940, preco: 36.9, corFundo: '#27272a', corDestaque: '#d4d4d8', capa: 'https://m.media-amazon.com/images/I/91oujAEGI8L._UF1000,1000_QL80_.jpg' },
    { titulo: 'Crime e Castigo', formato: 'Capa Dura', nota: 4.9, avaliacoes: 710, preco: 66.9, corFundo: '#3b0764', corDestaque: '#d8b4fe', capa: 'https://http2.mlstatic.com/D_NQ_NP_782784-MLA116238583417_082026-O.webp' },
    { titulo: 'O Nome do Vento', formato: 'Capa Comum', nota: 4.8, avaliacoes: 1105, preco: 57.9, corFundo: '#0f172a', corDestaque: '#7dd3fc', capa:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV7neDOnoR1NbDW-MxDfuwYsdW9LDzkAzsUcwRnnSPm0QjMeJF9kv3Mbxx&s=10' },
  ];

  prateleiras: PrateleiraItem[] = [];

  indices = signal<Record<string, number>>({
    'mais-vendidos': 0,
    lancamentos: 0,
    recomendados: 0,
    promocoes: 0,
  });

  private timers: Record<string, ReturnType<typeof setInterval> | null> = {};

  constructor() {
    this.montarPrateleiras();
    for (const p of this.prateleiras) {
      this.startAutoPlay(p.id);
    }
  }

  ngOnDestroy(): void {
    for (const key of Object.keys(this.timers)) {
      this.stopAutoPlay(key);
    }
  }

  private embaralhar<T>(lista: T[]): T[] {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  private criarCapaSvg(titulo: string, corFundo: string, corDestaque: string): string {
    const textoCurto = titulo.length > 22 ? titulo.slice(0, 20) + '…' : titulo;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" viewBox="0 0 240 320">
      <rect width="240" height="320" rx="8" fill="${corFundo}"/>
      <rect x="16" y="16" width="208" height="288" rx="4" fill="none" stroke="${corDestaque}" stroke-opacity="0.45" stroke-width="2"/>
      <text x="120" y="150" text-anchor="middle" fill="${corDestaque}" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${textoCurto}</text>
      <text x="120" y="182" text-anchor="middle" fill="#e2e8f0" fill-opacity="0.7" font-family="Arial, sans-serif" font-size="11">YOMERU</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  montarPrateleiras(): void {
    const embaralhado = this.embaralhar(this.catalogoVariado);

    const configs: {
      id: string;
      titulo: string;
      linkTexto: string;
      tipo: 'normal' | 'lancamento' | 'promo';
    }[] = [
      { id: 'mais-vendidos', titulo: 'Mais vendidos', linkTexto: 'Veja mais', tipo: 'normal' },
      { id: 'lancamentos', titulo: 'Lançamentos', linkTexto: 'Ver todas as ofertas', tipo: 'lancamento' },
      { id: 'recomendados', titulo: 'Recomendados para você', linkTexto: 'Veja mais', tipo: 'normal' },
      { id: 'promocoes', titulo: 'Promoções e ofertas do dia', linkTexto: 'Ver todas as ofertas', tipo: 'promo' },
    ];

    this.prateleiras = configs.map((cfg, idxPrat) => {
      const inicio = idxPrat * this.livrosPorPrateleira;
      const fatia = embaralhado.slice(inicio, inicio + this.livrosPorPrateleira);

      const livros: LivroVitrine[] = fatia.map((item, idxLivro) => {
        const capaFinal = item.capa ?? this.criarCapaSvg(item.titulo, item.corFundo, item.corDestaque);

        if (cfg.tipo === 'promo') {
          const precoAntigo = item.preco;
          const precoPromo = Number((precoAntigo * 0.75).toFixed(2));
          return {
            id: `${cfg.id}-${idxLivro}-${item.titulo}`,
            titulo: item.titulo,
            formato: item.formato,
            nota: item.nota,
            avaliacoes: item.avaliacoes,
            preco: precoPromo,
            precoAntigo,
            selo: idxLivro < 8 ? 'Oferta' : undefined,
            capa: capaFinal,
          };
        }

        return {
          id: `${cfg.id}-${idxLivro}-${item.titulo}`,
          titulo: item.titulo,
          formato: item.formato,
          nota: item.nota,
          avaliacoes: item.avaliacoes,
          preco: item.preco,
          selo:
            cfg.tipo === 'lancamento' && idxLivro < 3
              ? 'Lançamento'
              : cfg.id === 'mais-vendidos' && idxLivro === 0
                ? 'Mais vendido'
                : undefined,
          capa: capaFinal,
        };
      });

      return {
        id: cfg.id,
        titulo: cfg.titulo,
        linkTexto: cfg.linkTexto,
        livros,
      };
    });

    this.indices.set({
      'mais-vendidos': 0,
      lancamentos: 0,
      recomendados: 0,
      promocoes: 0,
    });
  }

  totalPaginas(prateleira: PrateleiraItem): number {
    return Math.max(1, Math.ceil(prateleira.livros.length / this.itensPorPagina));
  }

  indiceAtual(id: string): number {
    return this.indices()[id] ?? 0;
  }

  next(prateleira: PrateleiraItem): void {
    const total = this.totalPaginas(prateleira);
    this.indices.update((atual) => ({
      ...atual,
      [prateleira.id]: ((atual[prateleira.id] ?? 0) + 1) % total,
    }));
    this.restartAutoPlay(prateleira.id);
  }

  prev(prateleira: PrateleiraItem): void {
    const total = this.totalPaginas(prateleira);
    this.indices.update((atual) => ({
      ...atual,
      [prateleira.id]: ((atual[prateleira.id] ?? 0) - 1 + total) % total,
    }));
    this.restartAutoPlay(prateleira.id);
  }

  goToPage(prateleiraId: string, pageIndex: number): void {
    this.indices.update((atual) => ({
      ...atual,
      [prateleiraId]: pageIndex,
    }));
    this.restartAutoPlay(prateleiraId);
  }

  startAutoPlay(prateleiraId: string): void {
    this.stopAutoPlay(prateleiraId);
    const item = this.prateleiras.find((p) => p.id === prateleiraId);
    if (!item) return;

    const total = this.totalPaginas(item);
    if (total <= 1) return;

    this.timers[prateleiraId] = setInterval(() => {
      this.indices.update((atual) => ({
        ...atual,
        [prateleiraId]: ((atual[prateleiraId] ?? 0) + 1) % total,
      }));
    }, 6000);
  }

  stopAutoPlay(prateleiraId: string): void {
    const t = this.timers[prateleiraId];
    if (t !== null && t !== undefined) {
      clearInterval(t);
      this.timers[prateleiraId] = null;
    }
  }

  private restartAutoPlay(prateleiraId: string): void {
    this.startAutoPlay(prateleiraId);
  }

  inteiro(preco: number): number {
    return Math.floor(preco);
  }

  centavos(preco: number): string {
    return Math.round((preco - Math.floor(preco)) * 100)
      .toString()
      .padStart(2, '0');
  }

  estrelasCheias(nota: number): number[] {
    return Array.from({ length: Math.round(nota) }, (_, i) => i);
  }

  estrelasVazias(nota: number): number[] {
    return Array.from({ length: Math.max(0, 5 - Math.round(nota)) }, (_, i) => i);
  }

  adicionar(livro: LivroVitrine): void {
    alert(`"${livro.titulo}" adicionado!`);
  }
}