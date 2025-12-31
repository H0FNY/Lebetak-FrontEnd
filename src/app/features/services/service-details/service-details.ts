import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientService } from '../../../core/services/client.service';
import { ServiceProfile } from '../../../core/models/service.models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-service-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './service-details.html',
    styleUrls: ['./service-details.css']
})
export class ServiceDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private clientService = inject(ClientService);
    private authService = inject(AuthService);

    service = signal<ServiceProfile | null>(null);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);
    currentUserId = signal<string | null>(null);
    isOwner = signal<boolean>(false);

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.currentUserId.set(user.id);
            this.isOwner.set(user.role === 'Owner');
        }

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.fetchServiceDetails(Number(id));
        } else {
            this.error.set('رقم الخدمة غير صحيح');
            this.isLoading.set(false);
        }
    }

    fetchServiceDetails(id: number) {
        this.isLoading.set(true);
        this.clientService.getServiceById(id).subscribe({
            next: (data) => {
                this.service.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching service details:', err);
                this.error.set('فشل تحميل تفاصيل الخدمة');
                this.isLoading.set(false);
            }
        });
    }

    goBack() {
        this.router.navigate(['/my-services']);
    }
}
