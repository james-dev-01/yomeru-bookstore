import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// "Foto" do livro na hora da compra (se o preço mudar depois, o pedido não muda)
@Schema({ _id: false })
export class ItemPedido {
  @Prop({ type: Types.ObjectId, ref: 'Livro', required: true })
  livroId: Types.ObjectId;

  @Prop({ required: true })
  titulo: string;

  @Prop({ required: true })
  precoUnitario: number;

  @Prop({ required: true, min: 1 })
  quantidade: number;
}

const ItemPedidoSchema = SchemaFactory.createForClass(ItemPedido);

export type PedidoDocument = HydratedDocument<Pedido>;

@Schema({ collection: 'pedidos', versionKey: false })
export class Pedido {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  usuarioId: Types.ObjectId;

  @Prop({ required: true })
  numero: string;

  @Prop({ type: [ItemPedidoSchema], default: [] })
  itens: ItemPedido[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  frete: number;

  @Prop({ required: true })
  valorTotal: number;

  @Prop({ required: true, enum: ['credito', 'debito', 'pix'] })
  formaPagamento: string;

  // "pendente" até o Mercado Pago confirmar (passo 8)
  @Prop({ default: 'pendente', enum: ['pendente', 'pago', 'cancelado'] })
  statusPagamento: string;

  // Dados do Mercado Pago (passo 8)
  @Prop()
  pagamentoId?: string;

  @Prop()
  statusMercadoPago?: string;

  @Prop({ default: Date.now })
  dataPedido: Date;
}

export const PedidoSchema = SchemaFactory.createForClass(Pedido);