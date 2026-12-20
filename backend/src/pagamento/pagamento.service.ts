import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { Pedido, PedidoDocument } from '../pedidos/pedido.schema';

@Injectable()
export class PagamentoService {
  private readonly payment: Payment;
  private readonly preference: Preference;
  private readonly modoTeste: boolean;
  private readonly frontUrl: string;

  constructor(
    @InjectModel(Pedido.name)
    private readonly pedidoModel: Model<PedidoDocument>,
    config: ConfigService,
  ) {
    // O token vem SÓ do backend/.env
    const accessToken = config.get<string>('MP_ACCESS_TOKEN');
    if (!accessToken) {
      throw new Error('MP_ACCESS_TOKEN não configurado no backend/.env');
    }

    this.modoTeste = accessToken.startsWith('TEST-');
    this.frontUrl = config.get<string>('FRONT_URL') ?? 'http://localhost:4200';

    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 },
    });
    this.payment = new Payment(client);
    this.preference = new Preference(client);
  }

  // Checkout Pro: cria a "preferência" e devolve o link de pagamento
  async criarCheckout(usuarioId: string, pedidoId: string) {
    const pedido = await this.buscarPedidoDoUsuario(usuarioId, pedidoId);

    if (pedido.statusPagamento !== 'pendente') {
      throw new BadRequestException(
        `Este pedido já está "${pedido.statusPagamento}"`,
      );
    }

    let res: any;
    try {
      res = await this.preference.create({
        body: {
          items: [
            {
              id: pedido.id,
              title: `Pedido ${pedido.numero} - Yomeru`,
              quantity: 1,
              unit_price: pedido.valorTotal, // valor DO BANCO
              currency_id: 'BRL',
            },
          ],
          external_reference: pedido.id, // liga o pagamento ao nosso pedido
          back_urls: {
            success: `${this.frontUrl}/pedido/${pedido.id}?pagamento=aprovado`,
            failure: `${this.frontUrl}/pedido/${pedido.id}?pagamento=recusado`,
            pending: `${this.frontUrl}/pedido/${pedido.id}?pagamento=pendente`,
          },
        },
      });
    } catch (erro: any) {
      console.error('Erro do Mercado Pago:', erro?.message ?? erro);
      console.error('Detalhes:', JSON.stringify(erro?.cause ?? erro, null, 2));
      throw new BadGatewayException(
        'O Mercado Pago recusou o checkout. Veja o terminal do back.',
      );
    }

    return {
      pedidoId: pedido.id,
      numero: pedido.numero,
      valorTotal: pedido.valorTotal,
      preferenciaId: res.id,
      linkPagamento: res.init_point,
    };
  }

  // 👇 NOVO: pergunta ao Mercado Pago se o pedido foi pago
  async verificarPagamento(usuarioId: string, pedidoId: string) {
    const pedido = await this.buscarPedidoDoUsuario(usuarioId, pedidoId);

    // Já está pago ou cancelado? Não precisa perguntar de novo
    if (pedido.statusPagamento !== 'pendente') {
      return this.resumo(pedido);
    }

    let res: any;
    try {
      // Busca os pagamentos que têm o id do nosso pedido
      res = await this.payment.search({
        options: {
          external_reference: pedido.id,
          sort: 'date_created',
          criteria: 'desc', // mais novo primeiro
        },
      });
    } catch (erro: any) {
      console.error('Erro do Mercado Pago:', erro?.message ?? erro);
      console.error('Detalhes:', JSON.stringify(erro?.cause ?? erro, null, 2));
      throw new BadGatewayException(
        'Não foi possível consultar o Mercado Pago. Veja o terminal do back.',
      );
    }

    const pagamentos: any[] = res?.results ?? [];

    // Nenhum pagamento ainda: o cliente não pagou
    if (pagamentos.length === 0) {
      return this.resumo(pedido);
    }

    // Se tiver algum aprovado, usa ele. Senão, usa o mais novo.
    const escolhido =
      pagamentos.find((p) => p.status === 'approved') ?? pagamentos[0];

    pedido.pagamentoId = String(escolhido.id);
    pedido.statusMercadoPago = escolhido.status;

    // Só o Mercado Pago dizendo "approved" deixa o pedido "pago"
    if (escolhido.status === 'approved') {
      pedido.statusPagamento = 'pago';
    }

    await pedido.save();
    return this.resumo(pedido);
  }

  // Cria a cobrança Pix (sandbox dá 500, guardado para o futuro)
  async criarPix(usuarioId: string, email: string, pedidoId: string) {
    const pedido = await this.buscarPedidoDoUsuario(usuarioId, pedidoId);

    if (pedido.statusPagamento !== 'pendente') {
      throw new BadRequestException(
        `Este pedido já está "${pedido.statusPagamento}"`,
      );
    }
    if (pedido.formaPagamento !== 'pix') {
      throw new BadRequestException('Este pedido não foi feito com Pix');
    }

    const emailPagador = this.modoTeste
      ? 'comprador.yomeru@testuser.com'
      : email;

    let res: any;
    try {
      res = await this.payment.create({
        body: {
          transaction_amount: pedido.valorTotal,
          description: `Pedido ${pedido.numero} - Yomeru`,
          payment_method_id: 'pix',
          external_reference: pedido.id,
          payer: { email: emailPagador },
        },
        requestOptions: { idempotencyKey: `pix-${pedido.id}` },
      });
    } catch (erro: any) {
      console.error('Erro do Mercado Pago:', erro?.message ?? erro);
      console.error('Detalhes:', JSON.stringify(erro?.cause ?? erro, null, 2));
      throw new BadGatewayException(
        'O Mercado Pago recusou a cobrança. Veja o terminal do back.',
      );
    }

    pedido.pagamentoId = String(res.id);
    pedido.statusMercadoPago = res.status;
    await pedido.save();

    const dadosPix = res.point_of_interaction?.transaction_data;

    return {
      pedidoId: pedido.id,
      numero: pedido.numero,
      valorTotal: pedido.valorTotal,
      pagamentoId: pedido.pagamentoId,
      status: res.status,
      qrCode: dadosPix?.qr_code ?? null,
      qrCodeBase64: dadosPix?.qr_code_base64 ?? null,
      ticketUrl: dadosPix?.ticket_url ?? null,
    };
  }

  // O que a rota de status devolve
  private resumo(pedido: PedidoDocument) {
    return {
      pedidoId: pedido.id,
      numero: pedido.numero,
      valorTotal: pedido.valorTotal,
      statusPagamento: pedido.statusPagamento, // nosso: pendente / pago / cancelado
      statusMercadoPago: pedido.statusMercadoPago ?? null, // do MP: approved / in_process / rejected...
      pagamentoId: pedido.pagamentoId ?? null,
    };
  }

  // Igual ao buscarUm dos pedidos: pedido de outra pessoa dá 404
  private async buscarPedidoDoUsuario(usuarioId: string, pedidoId: string) {
    if (!pedidoId || !Types.ObjectId.isValid(pedidoId)) {
      throw new BadRequestException('Id de pedido inválido');
    }
    const pedido = await this.pedidoModel.findOne({
      _id: new Types.ObjectId(pedidoId),
      usuarioId: new Types.ObjectId(usuarioId),
    });
    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return pedido;
  }
}