// An interceptor runs on every request the app sends to the API.
// This one attaches the login token, so the API knows who is asking.

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './services/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  // Requests can't be changed, so a copy is made with the extra header.
  const requestToSend = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 with a token means the login has expired.
      // The user is logged out and sent to the Login page.
      if (error.status === 401 && token) {
        auth.logout();
        router.navigate(['/login']);
      }
      // The error is passed on so the page can show a message.
      return throwError(() => error);
    })
  );
};