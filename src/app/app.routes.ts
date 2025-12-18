import { Routes } from '@angular/router';

export const routes: Routes = [
{path:'login', title:'تسجيل دخول', loadComponent:()=>import('./features/auth/auth pages/login/login').then(c=>c.Login)},
{
  path: 'register-landing', 
  title: 'انشاء حساب', 
  loadComponent: () => import('./features/auth/auth pages/registrartion/register-landing/register-landing').then(c => c.RegisterLandingComponent)
},
{
  path: 'register/user', 
  title: ' انشاء حساب', 
  loadComponent: () => import('./features/auth/auth pages/registrartion/user-register/user-register').then(c => c.UserRegisterComponent)
},
{
  path: 'register/worker', 
  title: 'انشاء حساب', 
  loadComponent: () => import('./features/auth/auth pages/registrartion/worker-register/worker-register').then(c => c.WorkerRegisterComponent)
},
 {
   path: 'register/owner', 
   title: 'انشاء حساب', 
   loadComponent: () => import('./features/auth/auth pages/registrartion/owner-register/owner-register').then(c => c.OwnerRegisterComponent)
 },
{
  path:'specialist', 
  title:'المختصين',
  loadComponent:()=>import('./features/specialist/specialist').then(c=>c.SpecialistComponent)  
},
{
  path:'companies', 
  title:'الشركات',
  loadComponent:()=>import('./features/companies/companies').then(c=>c.CompaniesComponent)  
},
{
  path:'home', 
  title:'الرئيسية',
  loadComponent:()=>import('./features/home/home').then(c=>c.HomeComponent)  
} 
];

// i am utilizing lazy loading for all routes to optimize the initial bundle size and improve overall application performance.