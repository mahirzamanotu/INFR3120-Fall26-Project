// A guard decides if a page is allowed to open.
// This one only lets logged-in users open the Create and Edit pages.

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  // Not logged in: go to the Login page instead.
  // returnUrl remembers where the user was going, so Login can send them back there.
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};