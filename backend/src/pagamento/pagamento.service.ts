import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { Pedido, PedidoDocument } from '../pedidos/pedido.schema';

@Injectable()
export class PagamentoService {
  private readonly payment: Payment;
  private readonly modoTeste: boolean; // 👈 novo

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

    // 👈 Token de teste começa com "TEST-"
    this.modoTeste = accessToken.startsWith('TEST-');

    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 },
    });
    this.payment = new Payment(client);
  }

  // Cria a cobrança Pix de um pedido do usuário logado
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

    // 👈 No ambiente de teste o Mercado Pago pede e-mail @testuser.com
    const emailPagador = this.modoTeste
      ? 'comprador.yomeru@testuser.com'
      : email;

    let res: any;
    try {
      res = await this.payment.create({
        body: {
          // Valor DO BANCO, nunca o que o front manda
          transaction_amount: pedido.valorTotal,
          description: `Pedido ${pedido.numero} - Yomeru`,
          payment_method_id: 'pix',
          external_reference: pedido.id, // liga o pagamento ao nosso pedido
          payer: { email: emailPagador },
        },
        // Mesma chave para o mesmo pedido = o Mercado Pago não cobra 2 vezes
        requestOptions: { idempotencyKey: `pix-${pedido.id}` },
      });
    } catch (erro: any) {
      // 👈 Mostra o máximo de detalhes do erro no terminal
      console.error('Erro do Mercado Pago:', erro?.message ?? erro);
      console.error('Detalhes:', JSON.stringify(erro?.cause ?? erro, null, 2));
      throw new BadGatewayException(
        'O Mercado Pago recusou a cobrança. Veja o terminal do back.',
      );
    }

    // Guarda no pedido o número do pagamento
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
      qrCode: dadosPix?.qr_code ?? null, // "copia e cola"
      qrCodeBase64: dadosPix?.qr_code_base64 ?? null, // imagem do QR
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