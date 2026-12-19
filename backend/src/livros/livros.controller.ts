import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { LivrosService } from './livros.service';
import { CreateLivroDto } from './dto/create-livro.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PerfisGuard } from '../auth/perfis.guard';
import { Perfis } from '../auth/perfis.decorator';

@Controller('livros')
export class LivrosController {
  constructor(private readonly livrosService: LivrosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('admin')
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
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('admin')
  update(@Param('id') id: string, @Body() dto: Partial<CreateLivroDto>) {
    return this.livrosService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('admin')
  remove(@Param('id') id: string) {
    return this.livrosService.remove(id);
  }
}