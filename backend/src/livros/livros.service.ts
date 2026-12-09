import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Livro, LivroDocument } from './livro.schema';
import { CreateLivroDto } from './dto/create-livro.dto';

@Injectable()
export class LivrosService {
  constructor(@InjectModel(Livro.name) private livroModel: Model<LivroDocument>) {}

  create(dto: CreateLivroDto) {
    return this.livroModel.create(dto);
  }

  findAll(titulo?: string, categoria?: string) {
    const filtro: Record<string, unknown> = {};

    if(titulo) {
      filtro.titulo = { $regex: this.escapar(titulo), $options: 'i'};
    }
    if(categoria) {
      filtro.categoria = { $regex: `^${this.escapar(categoria)}$`, $options: 'i'};
      }
        return this.livroModel.find(filtro).exec();
    }

  private escapar(texto: string) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async findOne(id: string) {
    const livro = await this.livroModel.findById(id).exec();
    if (!livro) throw new NotFoundException('Livro não encontrado');
    return livro;
  }

  async update(id: string, dto: Partial<CreateLivroDto>) {
    const livro = await this.livroModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!livro) throw new NotFoundException('Livro não encontrado');
    return livro;
  }

  async remove(id: string) {
    const livro = await this.livroModel.findByIdAndDelete(id).exec();
    if (!livro) throw new NotFoundException('Livro não encontrado');
    return livro;
  }
}
