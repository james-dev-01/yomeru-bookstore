export class CreateLivroDto {
  titulo: string;
  autor: string;
  preco: number;
  categoria: string;
  descricao?: string;
  capaUrl?: string;
  estoque?: number;
}
