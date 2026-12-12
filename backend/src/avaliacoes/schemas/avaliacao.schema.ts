import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AvaliacaoDocument = HydratedDocument<Avaliacao>;

@Schema({ timestamps: true, collection: 'avaliacoes' })
export class Avaliacao {
  @Prop({ type: Types.ObjectId, ref: 'Livro', required: true })
  livroId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  autor: string;

  @Prop({ required: true, min: 1, max: 5 })
  nota: number;

  @Prop({ required: true, trim: true })
  comentario: string;
}

export const AvaliacaoSchema = SchemaFactory.createForClass(Avaliacao);