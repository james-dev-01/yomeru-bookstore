import { Component } from '@angular/core';
import { Hero } from '../hero/hero';
import { Prateleiras } from '../prateleiras/prateleiras';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Hero, Prateleiras],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}