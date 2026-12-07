import { LivrosModule } from './livros.module';
import { LivroSchema } from './dto/livro.schema';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LivrosController } from './livros.controller';
import { LivrosService } from './livros.service';
import { livro, LivroSchema } from './livro.schema';

@Module({
  import: [MongooseModule.forFeature([{ name: Livro.name, schema: LivroSchema }])],
  controllers: [LivrosController],
  providers: [LivrosService],
})
export class LivrosModule {}
