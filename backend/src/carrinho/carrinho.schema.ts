import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Um item do carrinho: qual livro e quantas unidades
@Schema({ _id: false })
export class ItemCarrinho {
  @Prop({ type: Types.ObjectId, ref: 'Livro', required: true })
  livroId: Types.ObjectId;

  @Prop({ required: true, min: 1, default: 1 })
  quantidade: number;
}

const ItemCarrinhoSchema = SchemaFactory.createForClass(ItemCarrinho);

export type CarrinhoDocument = HydratedDocument<Carrinho>;

// Cada usuário tem UM carrinho
@Schema({ collection: 'carrinhos', versionKey: false, timestamps: true })
export class Carrinho {
  @Prop({ type: Types.ObjectId, required: true, unique: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: [ItemCarrinhoSchema], default: [] })
  itens: ItemCarrinho[];
}

export const CarrinhoSchema = SchemaFactory.createForClass(Carrinho);