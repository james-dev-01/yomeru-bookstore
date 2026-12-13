import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { LivrosService } from './livros.service';
import { CreateLivroDto } from './dto/create-livro.dto';

@Controller('livros')
export class LivrosController {
  constructor(private readonly livrosService: LivrosService) {}

  @Post()
  create(@Body() dto: CreateLivroDto) {
    return this.livrosService.create(dto);
  }

  @Get()
  findAll(
    @Query('titulo') titulo?: string,
    @Query('categoria') categoria?: string,
  ) {
    return this.livrosService.findAll(titulo, categoria);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.livrosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateLivroDto>) {
    return this.livrosService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.livrosService.remove(id);
  }
}
