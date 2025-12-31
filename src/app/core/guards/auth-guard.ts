import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const platformId = inject(PLATFORM_ID);

  // Allow server-side rendering to handle the request (client will verify auth)
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    console.log('AuthGuard: User is authenticated. Allowing access.');
    return true;
  }

  console.warn('AuthGuard: User is NOT authenticated. Redirecting to login.', {
    url: state.url,
    token: authService.getToken(),
    currentUser: authService.currentUserValue
  });

  // Redirect to login page with the return URL
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
