import { ValidationPipe } from '@nestjs/common';
import * as dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS: deixa o front Angular (porta 4200) conversar com a API
  app.enableCors({
    origin: 'http://localhost:4200',
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Swagger: página que mostra e testa todas as rotas da API
  const config = new DocumentBuilder()
    .setTitle('API Yomeru')
    .setDescription('API do e-commerce de livros, mangás e manhwas Yomeru')
    .setVersion('1.0')
    .addBearerAuth() // botão "Authorize" para colar o token JWT
    .addSecurityRequirements('bearer') // envia o token em todas as rotas
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true }, // não perde o token ao recarregar
  });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();