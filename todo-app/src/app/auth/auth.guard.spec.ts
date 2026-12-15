import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthorizationService } from '../services/authorization.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/todos/new' } as RouterStateSnapshot),
    );

  function setup(loggedIn: boolean): void {
    TestBed.configureTestingModule({
      providers: [{ provide: AuthorizationService, useValue: { isLoggedIn: () => loggedIn } }],
    });
  }

  it('lets the user in when a token exists', () => {
    setup(true);
    expect(run()).toBe(true);
  });

  it('sends the user to /login with the asked page when there is no token', () => {
    setup(false);
    const result = run() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login?returnUrl=%2Ftodos%2Fnew');
  });
});
