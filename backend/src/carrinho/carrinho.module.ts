import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Carrinho, CarrinhoSchema } from './carrinho.schema';
import { CarrinhoController } from './carrinho.controller';
import { CarrinhoService } from './carrinho.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Carrinho.name, schema: CarrinhoSchema }]),
  ],
  controllers: [CarrinhoController],
  providers: [CarrinhoService],
})
export class CarrinhoModule {}