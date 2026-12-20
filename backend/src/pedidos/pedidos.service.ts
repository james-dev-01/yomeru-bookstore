import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Pedido, PedidoDocument } from './pedido.schema';
import { CreatePedidoDto } from './dto/create-pedido.dto';

const FRETE = 12.9;
const FRETE_GRATIS_A_PARTIR_DE = 99.9;

@Injectable()
export class PedidosService {
  constructor(
    @InjectModel(Pedido.name)
    private readonly pedidoModel: Model<PedidoDocument>,
  ) {}

  async criar(usuarioId: string, dto: CreatePedidoDto) {
    const usuario = new Types.ObjectId(usuarioId);
    const LivroModel = this.pedidoModel.db.model('Livro');
    const CarrinhoModel = this.pedidoModel.db.model('Carrinho');

    // 1. Pega o carrinho do usuário
    const carrinho: any = await CarrinhoModel.findOne({ usuarioId: usuario });
    if (!carrinho || carrinho.itens.length === 0) {
      throw new BadRequestException('Seu carrinho está vazio');
    }

    // 2. Monta os itens com o preço DO BANCO e confere o estoque
    const itens: any[] = [];
    for (const item of carrinho.itens) {
      const livro: any = await LivroModel.findById(item.livroId);
      if (!livro) {
        throw new NotFoundException('Um livro do seu carrinho não existe mais');
      }
      const controlaEstoque = typeof livro.estoque === 'number';
      if (controlaEstoque && livro.estoque < item.quantidade) {
        throw new BadRequestException(`Estoque insuficiente para "${livro.titulo}"`);
      }
      itens.push({
        livroId: livro._id,
        titulo: livro.titulo,
        precoUnitario: Number(livro.preco),
        quantidade: item.quantidade,
        controlaEstoque,
      });
    }

    // 3. Desconta o estoque. Se um falhar no meio, devolve os que já foram descontados.
    const descontados: any[] = [];
    for (const item of itens) {
      if (!item.controlaEstoque) continue;
      const resultado = await LivroModel.updateOne(
        { _id: item.livroId, estoque: { $gte: item.quantidade } },
        { $inc: { estoque: -item.quantidade } },
      );
      if (resultado.modifiedCount === 0) {
        for (const d of descontados) {
          await LivroModel.updateOne(
            { _id: d.livroId },
            { $inc: { estoque: d.quantidade } },
          );
        }
        throw new BadRequestException(`Estoque insuficiente para "${item.titulo}"`);
      }
      descontados.push(item);
    }

    // 4. Calcula os valores (mesma regra de frete do front)
    const subtotal = this.arredondar(
      itens.reduce((soma, i) => soma + i.precoUnitario * i.quantidade, 0),
    );
    const frete = subtotal >= FRETE_GRATIS_A_PARTIR_DE ? 0 : FRETE;
    const valorTotal = this.arredondar(subtotal + frete);

    // 5. Salva o pedido
    const pedido = await this.pedidoModel.create({
      usuarioId: usuario,
      numero: 'YM-' + Date.now().toString().slice(-8),
      itens: itens.map(({ controlaEstoque, ...resto }) => resto),
      subtotal,
      frete,
      valorTotal,
      formaPagamento: dto.formaPagamento,
    });

    // 6. Esvazia o carrinho
    carrinho.itens = [];
    await carrinho.save();

    return pedido;
  }

  // Meus pedidos, do mais novo para o mais antigo
  listar(usuarioId: string) {
    return this.pedidoModel
      .find({ usuarioId: new Types.ObjectId(usuarioId) })
      .sort({ dataPedido: -1 });
  }

  // Um pedido meu (pedido de outra pessoa dá 404)
  async buscarUm(usuarioId: string, id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Id de pedido inválido');
    }
    const pedido = await this.pedidoModel.findOne({
      _id: new Types.ObjectId(id),
      usuarioId: new Types.ObjectId(usuarioId),
    });
    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return pedido;
  }

  // Confirma o pagamento (Mercado Pago / Webhook) ou cancela e devolve o estoque
  async atualizarStatusPagamento(
    usuarioId: string,
    id: string,
    statusPagamento: 'pago' | 'cancelado',
  ) {
    const pedido = await this.buscarUm(usuarioId, id);

    if (pedido.statusPagamento !== 'pendente') {
      throw new BadRequestException(
        `Este pedido já está com status "${pedido.statusPagamento}"`,
      );
    }

    if (statusPagamento === 'cancelado') {
      const LivroModel = this.pedidoModel.db.model('Livro');
      for (const item of pedido.itens) {
        await LivroModel.updateOne(
          { _id: item.livroId, estoque: { $type: 'number' } },
          { $inc: { estoque: item.quantidade } },
        );
      }
    }

    pedido.statusPagamento = statusPagamento;
    await pedido.save();
    return pedido;
  }

  private arredondar(valor: number) {
    return Math.round(valor * 100) / 100;
  }
}
