import { Component, signal, OnInit, OnDestroy } from '@angular/core';

interface HeroSlide {
  id: string;
  themeClass: string;
  tag: string;
  title: string;
  subtitlePrefix: string;
  subtitleHighlight: string;
  ctaText: string;
  ctaLink: string;
  books: { src: string; alt: string }[];
}

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero implements OnInit, OnDestroy {
  currentIndex = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  slides: HeroSlide[] = [
    {
      id: 'manhwa',
      themeClass: 'theme-manhwa',
      tag: 'COLEÇÃO COREANA',
      title: 'MANHWAS',
      subtitlePrefix: 'AS MELHORES WEBTOONS EM',
      subtitleHighlight: 'EDIÇÃO FÍSICA!',
      ctaText: 'EXPLORAR\nCATÁLOGO!',
      ctaLink: '#manhwa',
      books: [
        { src: 'https://m.media-amazon.com/images/I/61EYZ1S4tCL.jpg', alt: 'Solo Leveling' },
        { src: 'https://m.media-amazon.com/images/I/61z+k1oFUsS.jpg', alt: 'Tower of God' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5ogUiBZ4KNCyIFdwxL_vVa6jcr2LzKWWgFvD0SltY3Q&s=10', alt: 'Omniscient Reader' },
        { src: 'https://m.media-amazon.com/images/I/81FoJAa2vJL.jpg', alt: 'The Beginning After The End' },
        { src: 'https://m.media-amazon.com/images/I/81wGbUNfTXL.jpg', alt: 'Noblesse' },
      ],
    },
    {
      id: 'terror',
      themeClass: 'theme-terror',
      tag: 'NOITES SEM DORMIR',
      title: 'TERROR',
      subtitlePrefix: 'CLÁSSICOS DO HORROR QUE VÃO',
      subtitleHighlight: 'ARREPIAR VOCÊ!',
      ctaText: 'GARANTA\nO SEU!',
      ctaLink: '#terror',
      books: [
        { src: 'https://m.media-amazon.com/images/I/81CfbcFFyHL.jpg', alt: 'Uzumaki' },
        { src: 'https://m.media-amazon.com/images/I/61MgodE1s0L.jpg', alt: 'Drácula' },
        { src: 'https://m.media-amazon.com/images/I/91g9Dvtf+jL.jpg', alt: 'It: A Coisa' },
        { src: 'https://m.media-amazon.com/images/I/71EN70cTDWL._AC_UF1000,1000_QL80_.jpg', alt: 'Contos de Horror' },
        { src: 'https://m.media-amazon.com/images/I/71sW9BEbAlL._AC_UF1000,1000_QL80_.jpg', alt: 'O Chamado de Cthulhu' },
      ],
    },
    {
      id: 'romance',
      themeClass: 'theme-romance',
      tag: 'HISTÓRIAS INESQUECÍVEIS',
      title: 'ROMANCE',
      subtitlePrefix: 'OS MAIORES SUCESSOS PARA',
      subtitleHighlight: 'SE APAIXONAR!',
      ctaText: 'CONFERIR\nTÍTULOS!',
      ctaLink: '#romance',
      books: [
        { src: 'https://m.media-amazon.com/images/I/719esIW3D7L.jpg', alt: 'Orgulho e Preconceito' },
        { src: 'https://m.media-amazon.com/images/I/81y65R9x7QL._UF1000,1000_QL80_.jpg', alt: 'Apaixonada' },
        { src: 'https://m.media-amazon.com/images/I/71XYN4v3HEL._AC_UF1000,1000_QL80_.jpg', alt: 'A hipótese do amor' },
        { src: 'https://m.media-amazon.com/images/I/91r5G8RxqfL.jpg', alt: 'É Assim Que Acaba' },
        { src: 'https://m.media-amazon.com/images/I/517OqD31evL._AC_UF1000,1000_QL80_.jpg', alt: 'A culpa e das estrelas' },
      ],
    },
    {
      id: 'tecnologia',
      themeClass: 'theme-tecnologia',
      tag: 'DEV & INOVAÇÃO',
      title: 'TECNOLOGIA',
      subtitlePrefix: 'GUIAS ESSENCIAIS PARA',
      subtitleHighlight: 'EVOLUIR SEU CÓDIGO!',
      ctaText: 'VER\nLIVROS!',
      ctaLink: '#tecnologia',
      books: [
        { src: 'https://m.media-amazon.com/images/I/81Rnac2Fq+L._AC_UF1000,1000_QL80_.jpg', alt: 'Clean Code' },
        { src: 'https://m.media-amazon.com/images/I/817pJNbxSXL.jpg', alt: 'Algoritmos' },
        { src: 'https://m.media-amazon.com/images/I/815d9tE7jSL.jpg', alt: 'Arquitetura Limpa' },
        { src: 'https://m.media-amazon.com/images/I/71gxeMrv7KL._AC_UF1000,1000_QL80_.jpg', alt: 'JavaScript Pro' },
        { src: 'https://m.media-amazon.com/images/I/51nL96Abi1L._UF1000,1000_QL80_.jpg', alt: 'Design Patterns' },
      ],
    },
    {
      id: 'manga',
      themeClass: 'theme-manga',
      tag: 'PLANET MANGÁ',
      title: 'MANGÁS',
      subtitlePrefix: 'OS SEUS TÍTULOS FAVORITOS',
      subtitleHighlight: 'RETORNARAM!',
      ctaText: 'GARANTA\nOS SEUS!',
      ctaLink: '#manga',
      books: [
        { src: 'https://m.media-amazon.com/images/I/71oZmNhST-L._AC_UF1000,1000_QL80_.jpg', alt: 'Demon Slayer' },
        { src: 'https://http2.mlstatic.com/D_NQ_NP_978040-MLU50423597035_062022-O.webp', alt: 'Jujutsu Kaisen' },
        { src: 'https://m.media-amazon.com/images/I/71t11qhOQVL._AC_UF1000,1000_QL80_.jpg', alt: 'Frieren' },
        { src: 'https://m.media-amazon.com/images/I/71QS2yNxhoL._AC_UF1000,1000_QL80_.jpg', alt: 'Chainsaw Man' },
        { src: 'https://m.media-amazon.com/images/I/716EGgqzyOL._AC_UF1000,1000_QL80_.jpg', alt: 'One Piece' },
      ],
    },
  ];

  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  next(): void {
    this.currentIndex.update((i) => (i + 1) % this.slides.length);
    this.restartAutoPlay();
  }

  prev(): void {
    this.currentIndex.update((i) => (i - 1 + this.slides.length) % this.slides.length);
    this.restartAutoPlay();
  }

  goToSlide(index: number): void {
    if (index >= 0 && index < this.slides.length) {
      this.currentIndex.set(index);
      this.restartAutoPlay();
    }
  }

  startAutoPlay(): void {
    this.stopAutoPlay();
    this.timer = setInterval(() => {
      this.currentIndex.update((i) => (i + 1) % this.slides.length);
    }, 5000);
  }

  stopAutoPlay(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private restartAutoPlay(): void {
    this.startAutoPlay();
  }
}