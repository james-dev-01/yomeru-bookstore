import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type FavoritoDocument = HydratedDocument<Favorito>;

@Schema({ collection: 'favoritos', versionKey: false })
export class Favorito {
  // Quem favoritou (o _id da coleção users)
  @Prop({ type: Types.ObjectId, required: true })
  usuarioId: Types.ObjectId;

  // Qual livro (ref: 'Livro' deixa a gente puxar o livro completo depois)
  @Prop({ type: Types.ObjectId, ref: 'Livro', required: true })
  livroId: Types.ObjectId;

  @Prop({ default: Date.now })
  dataFavoritado: Date;
}

export const FavoritoSchema = SchemaFactory.createForClass(Favorito);

// Impede o mesmo usuário de favoritar o mesmo livro duas vezes
FavoritoSchema.index({ usuarioId: 1, livroId: 1 }, { unique: true });