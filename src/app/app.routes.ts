import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'admin', canActivate: [authGuard], loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES) },

  { path: 'login', title: 'تسجيل دخول', loadComponent: () => import('./features/auth/auth pages/login/login').then(c => c.Login) },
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
    path: 'specialist',
    title: 'المختصين',
    loadComponent: () => import('./features/specialist/specialist').then(c => c.SpecialistComponent)
  },
  {
    path: 'specialist/:id',
    title: 'ملف المختص',
    loadComponent: () => import('./features/specialist/specialist-profile/specialist-profile.component').then(c => c.SpecialistProfileComponent)
  },
  {
    path: 'specialist/project/:id',
    title: 'تفاصيل المشروع',
    loadComponent: () => import('./features/specialist/project-profile/project-profile.component').then(c => c.ProjectProfileComponent)
  },
  {
    path: 'my-posts',
    title: 'إعلاناتي',
    loadComponent: () => import('./features/client/my-posts/my-posts.component').then(m => m.MyPostsComponent)
  },
  {
    path: 'companies',
    title: 'الشركات',
    loadComponent: () => import('./features/companies/companies').then(c => c.CompaniesComponent)
  },

  {
    path: 'worker/profile',
    title: 'الملف الشخصي',
    loadComponent: () => import('./features/worker/profile/worker-profile.component').then(m => m.WorkerProfileComponent),
    canActivate: [authGuard],
    data: { role: 'Worker' }
  },
  {
    path: 'my-proposals',

    title: 'عروضي',
    loadComponent: () => import('./features/worker/my-proposals/my-proposals.component').then(m => m.MyProposalsComponent),
    canActivate: [authGuard],
    data: { role: 'Worker' }
  },
  {
    path: 'ads',
    title: 'الإعلانات',
    loadComponent: () => import('./features/worker/ads/ads.component').then(m => m.AdsComponent),
    canActivate: [authGuard],
    data: { role: 'Worker' }
  },
  {
    path: 'ads/:id',
    loadComponent: () => import('./features/worker/post-details/post-details.component').then(m => m.PostDetailsComponent),
    canActivate: [authGuard],
    data: { role: 'Worker' }
  },
  {
    path: 'companies/:id',
    title: 'ملف الشركة',
    loadComponent: () => import('./features/companies/company-profile/company-profile.component').then(c => c.CompanyProfileComponent)
  },
  {
    path: 'companies/project/:id',
    title: 'تفاصيل مشروع الشركة',
    loadComponent: () => import('./features/companies/company-project-profile/company-project-profile.component').then(c => c.CompanyProjectProfileComponent)
  },
  {
    path: 'chats',
    title: 'المحادثات',
    loadComponent: () => import('./features/chat/chat').then(m => m.ChatComponent),
    canActivate: [authGuard]
  },
  {
    path: 'chats/:id',
    title: 'المحادثة',
    loadComponent: () => import('./features/chat/chat').then(m => m.ChatComponent),
    canActivate: [authGuard]
  },
  {
    path: 'my-services',
    title: 'طلبات الخدمات',
    loadComponent: () => import('./features/services/my-services/my-services').then(m => m.MyServicesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'services/:id',
    title: 'تفاصيل الخدمة',
    loadComponent: () => import('./features/services/service-details/service-details').then(m => m.ServiceDetailsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'home',
    title: 'الرئيسية',
    loadComponent: () => import('./features/home/home').then(c => c.HomeComponent)
  },
  {
    path: 'about',
    title: 'من نحن - لبيتك',
    loadComponent: () => import('./features/about/about').then(c => c.AboutComponent)
  }
];

// i am utilizing lazy loading for all routes to optimize the initial bundle size and improve overall application performance.