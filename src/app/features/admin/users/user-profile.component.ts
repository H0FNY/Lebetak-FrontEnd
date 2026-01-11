import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AdminService, DetailedAdminUser } from '../services/admin.service';

@Component({
    selector: 'app-user-profile',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './user-profile.component.html',
    styles: [`
    .profile-card {
      transition: all 0.3s ease;
    }
    .profile-card:hover {
      transform: translateY(-5px);
    }
  `]
})
export class UserProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private adminService = inject(AdminService);

    user = signal<DetailedAdminUser | null>(null);
    isLoading = signal(true);
    error = signal<string | null>(null);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.fetchUserProfile(id);
        } else {
            this.error.set('كود المستخدم غير موجود');
            this.isLoading.set(false);
        }
    }

    fetchUserProfile(id: string) {
        this.adminService.getUserProfile(id).subscribe({
            next: (userData) => {
                this.user.set(userData);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching user profile:', err);
                this.error.set('فشل تحميل بيانات المستخدم. يرجى المحاولة مرة أخرى.');
                this.isLoading.set(false);
            }
        });
    }
}
