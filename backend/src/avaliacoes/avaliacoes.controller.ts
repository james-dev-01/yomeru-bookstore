import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { AvaliacoesService } from './avaliacoes.service';
import { CreateAvaliacaoDto } from './dto/create-avaliacao.dto';

@Controller('avaliacoes')
export class AvaliacoesController {
  constructor(private readonly avaliacoesService: AvaliacoesService) {}

  @Post()
  criar(@Body() dto: CreateAvaliacaoDto) {
    return this.avaliacoesService.criar(dto);
  }

  @Get('livro/:livroId')
  listarPorLivro(@Param('livroId') livroId: string) {
    return this.avaliacoesService.listarPorLivro(livroId);
  }

  @Delete(':id')
  remover(@Param('id') id: string) {
    return this.avaliacoesService.remover(id);
  }
}