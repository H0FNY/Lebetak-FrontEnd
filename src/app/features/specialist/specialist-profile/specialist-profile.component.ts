import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SpecialistService } from '../../../core/services/specialist.service';
import { SpecialistProfile } from '../../../core/models/specialist.models';

@Component({
    selector: 'app-specialist-profile',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './specialist-profile.html',
    styleUrls: ['./specialist-profile.css']
})
export class SpecialistProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    router = inject(Router);
    private specialistService = inject(SpecialistService);

    specialist = signal<SpecialistProfile | null>(null);
    loading = signal<boolean>(true);
    error = signal<string | null>(null);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.fetchProfile(id);
        } else {
            this.error.set('Invalid specialist ID');
            this.loading.set(false);
        }
    }

    fetchProfile(id: string) {
        this.specialistService.getSpecialistProfile(id).subscribe({
            next: (data) => {
                this.specialist.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error fetching profile:', err);
                this.error.set('Failed to load profile data');
                this.loading.set(false);
            }
        });
    }
}
