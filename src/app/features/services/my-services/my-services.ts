import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../../core/services/client.service';
import { AuthService } from '../../../core/services/auth.service';
import { ServiceListItem } from '../../../core/models/service.models';
import { AddProjectModalComponent } from '../../../shared/components/add-project-modal/add-project-modal';

@Component({
    selector: 'app-my-services',
    standalone: true,
    imports: [CommonModule, RouterLink, AddProjectModalComponent],
    templateUrl: './my-services.html',
    styleUrls: ['./my-services.css']
})
export class MyServicesComponent implements OnInit {
    private clientService = inject(ClientService);
    private authService = inject(AuthService);
    private router = inject(Router);

    services = signal<ServiceListItem[]>([]);
    isLoading = signal<boolean>(true);
    errorMessage = signal<string | null>(null);
    userRole = signal<string | null>(null);
    showAddProjectModal = signal<boolean>(false);

    totalRequests = computed(() => this.services().length);
    pendingRequests = computed(() => this.services().filter(s => new Date(s.preferredTime) > new Date()).length);
    completedRequests = computed(() => this.services().filter(s => new Date(s.preferredTime) <= new Date()).length);

    ngOnInit() {
        const currentUser = this.authService.currentUserValue;
        if (currentUser) {
            this.userRole.set(currentUser.role);
            this.loadServices();
        }
    }

    loadServices() {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        const role = this.userRole();
        console.log('Current User Role:', role);

        let request;
        if (role === 'Client') {
            request = this.clientService.getAllForClient();
        } else if (role === 'Owner' || role === 'Company') {
            request = this.clientService.getAllForCompany();
        } else {
            console.warn('Unknown role for services:', role);
            this.isLoading.set(false);
            return;
        }

        request.subscribe({
            next: (data) => {
                this.services.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading services:', err);
                this.errorMessage.set('فشل تحميل قائمة الخدمات. يرجى المحاولة مرة أخرى.');
                this.isLoading.set(false);
            }
        });
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    openAddProjectModal() {
        this.showAddProjectModal.set(true);
    }

    closeAddProjectModal() {
        this.showAddProjectModal.set(false);
    }

    onProjectAdded() {
        // Option: Show success message
        this.closeAddProjectModal();
        // Maybe reload something if needed, but for now just close
    }
}
