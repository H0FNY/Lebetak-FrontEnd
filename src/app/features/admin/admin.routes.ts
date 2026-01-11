import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { UsersComponent } from './users/users.component';
import { PostsComponent } from './posts/posts.component';
import { ProposalsComponent } from './proposals/proposals.component';
import { ServicesComponent } from './services_section/services.component';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        component: AdminLayoutComponent,
        children: [
            { path: '', redirectTo: 'users', pathMatch: 'full' },
            { path: 'users', component: UsersComponent, title: 'المستخدمين' },
            { path: 'users/:id', loadComponent: () => import('./users/user-profile.component').then(m => m.UserProfileComponent), title: 'ملف المستخدم' },
            { path: 'posts', component: PostsComponent, title: 'الإعلانات' },
            { path: 'proposals', component: ProposalsComponent, title: 'العروض' },
            { path: 'services', component: ServicesComponent, title: 'الخدمات' }
        ]
    }
];
