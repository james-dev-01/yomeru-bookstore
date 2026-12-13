import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateAvaliacaoDto } from './dto/create-avaliacao.dto';
import { Avaliacao, AvaliacaoDocument } from './schemas/avaliacao.schema';

@Injectable()
export class AvaliacoesService {
  constructor(
    @InjectModel(Avaliacao.name)
    private avaliacaoModel: Model<AvaliacaoDocument>,
  ) {}

  async criar(dto: CreateAvaliacaoDto) {
    return this.avaliacaoModel.create({
      ...dto,
      livroId: new Types.ObjectId(dto.livroId),
    });
  }

  async listarPorLivro(livroId: string) {
    if (!Types.ObjectId.isValid(livroId)) {
      throw new BadRequestException('livroId inválido');
    }

    const avaliacoes = await this.avaliacaoModel
      .find({ livroId: new Types.ObjectId(livroId) })
      .sort({ createdAt: -1 })
      .exec();

    const total = avaliacoes.length;
    const soma = avaliacoes.reduce((acc, item) => acc + item.nota, 0);
    const media = total > 0 ? Number((soma / total).toFixed(1)) : 0;

    return { total, media, avaliacoes };
  }

  async remover(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID da avaliação inválido');
    }

    const removida = await this.avaliacaoModel.findByIdAndDelete(id).exec();
    if (!removida) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    return { mensagem: 'Avaliação removida com sucesso' };
  }
}