import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { LoadingService } from '../services/loading';

// Endereço da nossa API (o mesmo do auth.service.ts)
const API_URL = 'http://localhost:3000';
// Mesma chave que o auth.service.ts usa para guardar o token
const CHAVE_TOKEN = 'yomeru_token';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  loading.iniciar();

  // Só coloca o crachá em pedidos para a NOSSA API (nunca para Google Books etc.)
  const token = localStorage.getItem(CHAVE_TOKEN);
  const ehNossaApi = req.url.startsWith(API_URL);

  const pedido =
    token && ehNossaApi
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(pedido).pipe(
    catchError((erro: HttpErrorResponse) => {
      console.error(`[HTTP] Erro ${erro.status} em ${req.url}`);
      return throwError(() => erro);
    }),
    finalize(() => loading.finalizar())
  );
};