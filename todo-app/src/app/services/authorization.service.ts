import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { User } from '../models/user';

const TOKEN_KEY = 'token';
const LOGIN_KEY = 'login';

/** Sign in / sign out; the token is kept in the browser's localStorage. */
@Service()
export class AuthorizationService {
  private httpClient = inject(HttpClient);

  private token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  /** Login (e-mail) of the signed-in user, or null. */
  userLogin = signal<string | null>(localStorage.getItem(LOGIN_KEY));
  /** true when a token exists. */
  isLoggedIn = computed(() => this.token() !== null);

  /** Checks login + password with the backend and saves the token. */
  login(login: string, password: string): Observable<User> {
    return this.httpClient
      .post<User>('/api/login', { login, password })
      .pipe(tap((user) => this.saveSession(user)));
  }

  /** Quick visit: signs in with the guest account, no password needed. */
  loginAsGuest(): Observable<User> {
    return this.httpClient.post<User>('/api/login/guest', {}).pipe(tap((user) => this.saveSession(user)));
  }

  /** Signs out: removes the token from localStorage. */
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LOGIN_KEY);
    this.token.set(null);
    this.userLogin.set(null);
  }

  private saveSession(user: User): void {
    localStorage.setItem(TOKEN_KEY, user.token);
    localStorage.setItem(LOGIN_KEY, user.login);
    this.token.set(user.token);
    this.userLogin.set(user.login);
  }

  getToken(): string | null {
    return this.token();
  }
}
