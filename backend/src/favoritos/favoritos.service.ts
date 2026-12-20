import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Favorito, FavoritoDocument } from './favorito.schema';

@Injectable()
export class FavoritosService {
  constructor(
    @InjectModel(Favorito.name)
    private readonly favoritoModel: Model<FavoritoDocument>,
  ) {}

  // Lista os livros favoritos do usuário logado (mais recentes primeiro)
  async listar(usuarioId: string) {
    const favoritos = await this.favoritoModel
      .find({ usuarioId: new Types.ObjectId(usuarioId) })
      .sort({ dataFavoritado: -1 })
      .populate('livroId');

    // Devolve só os livros. Se um livro foi apagado, ele some da lista.
    return favoritos.map((f) => f.livroId).filter((livro) => livro);
  }

  async adicionar(usuarioId: string, livroId: string) {
    this.validarId(livroId);

    const jaExiste = await this.favoritoModel.exists({
      usuarioId: new Types.ObjectId(usuarioId),
      livroId: new Types.ObjectId(livroId),
    });
    if (jaExiste) {
      throw new ConflictException('Esse livro já está nos seus favoritos');
    }

    return this.favoritoModel.create({
      usuarioId: new Types.ObjectId(usuarioId),
      livroId: new Types.ObjectId(livroId),
    });
  }

  async remover(usuarioId: string, livroId: string) {
    this.validarId(livroId);

    const resultado = await this.favoritoModel.deleteOne({
      usuarioId: new Types.ObjectId(usuarioId),
      livroId: new Types.ObjectId(livroId),
    });
    if (resultado.deletedCount === 0) {
      throw new NotFoundException('Esse livro não está nos seus favoritos');
    }

    return { mensagem: 'Livro removido dos favoritos' };
  }

  private validarId(livroId: string) {
    if (!Types.ObjectId.isValid(livroId)) {
      throw new BadRequestException('Id de livro inválido');
    }
  }
}