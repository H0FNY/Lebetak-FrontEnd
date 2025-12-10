import { Routes } from '@angular/router';

export const routes: Routes = [
{path:'login', title:'تسجيل دخول', loadComponent:()=>import('./features/auth/auth pages/login/login').then(c=>c.Login)},
{path:'signup', title:'انشاء حساب', loadComponent:()=>import('./features/auth/auth pages/signup/signup').then(c=>c.Signup)}            

];
