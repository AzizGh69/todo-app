import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthorizationService } from '../services/authorization.service';

/** Pages are only reachable with a token; otherwise go to the sign-in page. */
export const authGuard: CanActivateFn = (route, state) => {
  if (inject(AuthorizationService).isLoggedIn()) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
