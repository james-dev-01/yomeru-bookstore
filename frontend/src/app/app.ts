import { Component, signal, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './features/header/header';

export type TemaSite = 'noite' | 'dia';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent {
  protected readonly title = signal('yomeru2');

  // Tema atual: começa com o que foi salvo no navegador (ou "noite")
  tema = signal<TemaSite>(this.lerTemaInicial());

  constructor() {
    // Toda vez que o tema muda: coloca no <html> e salva no navegador
    effect(() => {
      const atual = this.tema();
      document.documentElement.setAttribute('data-tema', atual);
      localStorage.setItem('yomeru_tema', atual);
    });
  }

  alternarTema(): void {
    this.tema.update((t) => (t === 'noite' ? 'dia' : 'noite'));
  }

  private lerTemaInicial(): TemaSite {
    const salvo = localStorage.getItem('yomeru_tema');
    return salvo === 'dia' || salvo === 'noite' ? salvo : 'noite';
  }
}