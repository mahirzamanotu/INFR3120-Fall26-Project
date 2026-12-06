// This file sets up the tools the whole Angular app uses.

import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Prints any uncaught errors in the browser console.
    provideBrowserGlobalErrorListeners(),

    // The router switches pages using the list in app.routes.ts.
    // withComponentInputBinding lets pages read values from the address, like a listing id.
    provideRouter(routes, withComponentInputBinding()),

    // HttpClient sends requests to the API.
    // The interceptor adds the login token to every request.
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};