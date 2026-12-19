import { SetMetadata } from '@nestjs/common';

// Nome interno da etiqueta (o porteiro procura por esse nome)
export const PERFIS_KEY = 'perfis';

// Uso na rota: @Perfis('admin')  ou  @Perfis('admin', 'cliente')
export const Perfis = (...perfis: Array<'cliente' | 'admin'>) =>
  SetMetadata(PERFIS_KEY, perfis);