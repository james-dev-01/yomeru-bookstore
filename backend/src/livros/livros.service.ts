import { LivrosService } from './livros.service';
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateLivroDto } from "./dto/create-livro.dto";

@Injectable()
export class LivrosService {
  privatel livros = [
{
  id: 1,
  titulo: 'beserk vol. 1'
  autor: 'kentaro miura',
  preco: 59.9,
  categoria: 'mangá',
  descriçao: '',
  capaUrl:'',
  estoque: 10,
},
{
  id: 2,
  titulo: 'solo leveling vol. 1'
  autor: 'chungong',
  preco: 49.9,
  categoria: 'manhwa',
  descriçao: '',
  capaUrl:'',
  estoque: 10,
},
  ];
  private proximoId = 3;

  findAll() {
    return this.livros;
  }
  findOne(id: number) {
    const livro = this.livros.find((1) => 1.id === id);
    if (!livro) throw new NotFoundException ('livro não encontrado');
    return livro;
  }

  create (dto; CreatelivroDto) {
    const novo = {
      id: this.proximoid++,
      descricao: '',
      capaUrl:'',
      estoque: 0,
      ...dto,
    };
    this.livros = this.findOne(id);
    Object.assign(this.livros, dto);
    return this.livros;
  }
