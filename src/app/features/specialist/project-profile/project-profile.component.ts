import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { SpecialistService } from '../../../core/services/specialist.service';
import { ProjectDetails } from '../../../core/models/specialist.models';

@Component({
    selector: 'app-project-profile',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './project-profile.html',
    styleUrls: ['./project-profile.css']
})
export class ProjectProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private specialistService = inject(SpecialistService);

    project = signal<ProjectDetails | null>(null);
    loading = signal<boolean>(true);
    error = signal<string | null>(null);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.fetchProject(Number(id));
        } else {
            this.error.set('Invalid project ID');
            this.loading.set(false);
        }
    }

    fetchProject(id: number) {
        this.specialistService.getProjectProfile(id).subscribe({
            next: (data) => {
                // Handle potential different response structure gracefully
                this.project.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error fetching project:', err);
                this.error.set('Failed to load project details');
                this.loading.set(false);
            }
        });
    }
}
