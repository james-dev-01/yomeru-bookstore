import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Carrinho, CarrinhoDocument } from './carrinho.schema';

@Injectable()
export class CarrinhoService {
  constructor(
    @InjectModel(Carrinho.name)
    private readonly carrinhoModel: Model<CarrinhoDocument>,
  ) {}

  // Mostra o carrinho com o livro completo e a quantidade de cada um
  async listar(usuarioId: string) {
    const carrinho = await this.carrinhoModel
      .findOne({ usuarioId: new Types.ObjectId(usuarioId) })
      .populate('itens.livroId');

    if (!carrinho) return [];

    return carrinho.itens
      .filter((item: any) => item.livroId) // livro apagado some do carrinho
      .map((item: any) => ({
        livro: item.livroId,
        quantidade: item.quantidade,
      }));
  }

  // Coloca +1 unidade do livro no carrinho
  async adicionar(usuarioId: string, livroId: string) {
    this.validarId(livroId);

    // O livro existe?
    const livro: any = await this.carrinhoModel.db
      .model('Livro')
      .findById(livroId);
    if (!livro) {
      throw new NotFoundException('Livro não encontrado');
    }

    // Procura o carrinho do usuário. Se não existir, cria um vazio.
    let carrinho = await this.carrinhoModel.findOne({
      usuarioId: new Types.ObjectId(usuarioId),
    });
    if (!carrinho) {
      carrinho = new this.carrinhoModel({
        usuarioId: new Types.ObjectId(usuarioId),
        itens: [],
      });
    }

    const item = carrinho.itens.find(
      (i) => i.livroId.toString() === livroId,
    );
    const novaQuantidade = (item?.quantidade ?? 0) + 1;

    // Confere o estoque (se o livro tiver esse campo)
    if (typeof livro.estoque === 'number' && novaQuantidade > livro.estoque) {
      throw new BadRequestException('Estoque insuficiente para esse livro');
    }

    if (item) {
      item.quantidade = novaQuantidade;
    } else {
      carrinho.itens.push({
        livroId: new Types.ObjectId(livroId),
        quantidade: 1,
      });
    }

    await carrinho.save();
    return this.listar(usuarioId);
  }

  // Tira 1 unidade do livro. Se era a última, o livro sai do carrinho.
  async removerUm(usuarioId: string, livroId: string) {
    this.validarId(livroId);

    const carrinho = await this.carrinhoModel.findOne({
      usuarioId: new Types.ObjectId(usuarioId),
    });
    const item = carrinho?.itens.find(
      (i) => i.livroId.toString() === livroId,
    );
    if (!carrinho || !item) {
      throw new NotFoundException('Esse livro não está no seu carrinho');
    }

    if (item.quantidade > 1) {
      item.quantidade -= 1;
    } else {
      carrinho.itens = carrinho.itens.filter(
        (i) => i.livroId.toString() !== livroId,
      );
    }

    await carrinho.save();
    return this.listar(usuarioId);
  }

  // Esvazia o carrinho
  async limpar(usuarioId: string) {
    await this.carrinhoModel.updateOne(
      { usuarioId: new Types.ObjectId(usuarioId) },
      { $set: { itens: [] } },
    );
    return { mensagem: 'Carrinho esvaziado' };
  }

  private validarId(livroId: string) {
    if (!Types.ObjectId.isValid(livroId)) {
      throw new BadRequestException('Id de livro inválido');
    }
  }
}