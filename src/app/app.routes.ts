import { Routes } from '@angular/router';

export const routes: Routes = [
{path:'login', title:'تسجيل دخول', loadComponent:()=>import('./features/auth/auth pages/login/login').then(c=>c.Login)},
{
  path: 'register-landing', 
  title: 'انشاء حساب', 
  loadComponent: () => import('./features/auth/auth pages/registrartion/register-landing/register-landing').then(c => c.RegisterLandingComponent)
}
];
