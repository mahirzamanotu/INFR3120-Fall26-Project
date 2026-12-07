// This service handles logging in, registering and logging out.
// Every page shares this one service, so they all agree on who is logged in.

import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { API_URL } from '../config';
import { AuthResponse, User } from '../models';

// The names used to save the login in the browser's storage.
const TOKEN_KEY = 'campusmarket_token';
const USER_KEY = 'campusmarket_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // currentUser is a "signal": a value that updates the page automatically when it changes.
  // It starts with any login saved from a previous visit.
  readonly currentUser = signal<User | null>(this.loadSavedUser());

  // isLoggedIn is true when there is a current user.
  // "computed" means it updates by itself whenever currentUser changes.
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  // Sends the new account details to the API.
  // If it works, the user is logged in straight away.
  register(username: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, { username, email, password })
      .pipe(tap((response) => this.saveLogin(response)));
  }

  // Sends the email and password to the API to check them.
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((response) => this.saveLogin(response)));
  }

  // Forgets the login and goes back to the home page.
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }

  // The token proves to the API who the user is. The interceptor adds it to requests.
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Saves the token and user in the browser, so a refresh keeps the user logged in.
  private saveLogin(response: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this.currentUser.set(response.user);
  }

  // Reads a saved user from the browser. If nothing is saved, nobody is logged in.
  private loadSavedUser(): User | null {
    const saved = localStorage.getItem(USER_KEY);
    return saved && localStorage.getItem(TOKEN_KEY) ? JSON.parse(saved) : null;
  }
}