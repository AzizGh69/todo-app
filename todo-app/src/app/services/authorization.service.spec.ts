import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthorizationService } from './authorization.service';

describe('AuthorizationService', () => {
  let service: AuthorizationService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthorizationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('is signed out when localStorage has no token', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.getToken()).toBeNull();
  });

  it('login posts the credentials and saves the token in localStorage', () => {
    service.login('mail@gmail.com', 'bingo').subscribe();

    const req = http.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ login: 'mail@gmail.com', password: 'bingo' });
    req.flush({ id: 1, login: 'mail@gmail.com', token: 'ffo33dde' });

    expect(localStorage.getItem('token')).toBe('ffo33dde');
    expect(service.isLoggedIn()).toBe(true);
    expect(service.userLogin()).toBe('mail@gmail.com');
  });

  it('a wrong password saves nothing', () => {
    service.login('mail@gmail.com', 'nope').subscribe({ error: () => {} });
    http.expectOne('/api/login').flush({ message: 'Incorrect' }, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('loginAsGuest posts to /api/login/guest and saves the guest token', () => {
    service.loginAsGuest().subscribe();

    const req = http.expectOne('/api/login/guest');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 2, login: 'guest@todo.app', token: 'guest7f3a9c' });

    expect(localStorage.getItem('token')).toBe('guest7f3a9c');
    expect(service.userLogin()).toBe('guest@todo.app');
  });

  it('logout removes the token from localStorage', () => {
    service.login('mail@gmail.com', 'bingo').subscribe();
    http.expectOne('/api/login').flush({ id: 1, login: 'mail@gmail.com', token: 'ffo33dde' });

    service.logout();
    expect(localStorage.getItem('token')).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });
});
