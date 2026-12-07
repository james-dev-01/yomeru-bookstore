import { Livro } from './../../../../src/app/models/livro.model';
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type LivroDocument = HydratedDocument<Livro>;

@Schema({ collation: 'livros' })
export class livro {
  @Prop({ required: true })
  titulo: string;

  @Prop({ required: true })
  autor: string;

  @Prop({ required: true })
  preco: number;

  @Prop({ required: true })
  categoria: string;

  @Prop()
  descricao?: string;

  @Prop()
  capaUrl: string;
  @Prop({ default: 0 })
  estoque: number;
}
export const LivroSchema = SchemaFactory.createForClass(Livro);
