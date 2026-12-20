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
  private readonly preference: Preference; // 👈 novo: Checkout Pro
  private readonly modoTeste: boolean;
  private readonly frontUrl: string; // 👈 novo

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

    // Endereço do front, para o Mercado Pago devolver o cliente depois
    this.frontUrl = config.get<string>('FRONT_URL') ?? 'http://localhost:4200';

    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 },
    });
    this.payment = new Payment(client);
    this.preference = new Preference(client); // 👈 novo
  }

  // 👇 NOVO: Checkout Pro. Cria a "preferência" e devolve o link de pagamento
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
          // Para onde o Mercado Pago manda o cliente depois de pagar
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
      // No teste usamos o link "sandbox"
      linkPagamento: this.modoTeste ? res.sandbox_init_point : res.init_point,
    };
  }

  // Cria a cobrança Pix de um pedido do usuário logado (sandbox dá 500)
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