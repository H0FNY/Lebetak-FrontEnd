import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpecialistService } from '../../../core/services/specialist.service';
import { MyProfileWorker } from '../../../core/models/worker.models';
import { Router } from '@angular/router';



@Component({
    selector: 'app-worker-profile',
    standalone: true,
    imports: [CommonModule],

    templateUrl: './worker-profile.component.html',
    styleUrls: ['./worker-profile.component.css']
})
export class WorkerProfileComponent implements OnInit {
    private specialistService = inject(SpecialistService);
    router = inject(Router);


    profile = signal<MyProfileWorker | null>(null);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    ngOnInit() {
        this.fetchProfile();
    }

    fetchProfile() {
        this.isLoading.set(true);
        this.specialistService.getMyProfile().subscribe({
            next: (data) => {
                this.profile.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching profile:', err);
                this.error.set('فشل تحميل بيانات الملف الشخصي.');
                this.isLoading.set(false);
            }
        });
    }
}
