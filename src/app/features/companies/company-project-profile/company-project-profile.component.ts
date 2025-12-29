import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common'; // Use Location for back navigation
import { CompanyService } from '../../../core/services/company.service';
import { CompanyProject, ProjectDetails } from '../../../core/models/company.models';

@Component({
    selector: 'app-company-project-profile',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './company-project-profile.html',
    styleUrls: ['./company-project-profile.css']
})
export class CompanyProjectProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private companyService = inject(CompanyService);
    private location = inject(Location);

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
        this.companyService.getCompanyProject(id).subscribe({
            next: (data) => {
                this.project.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error fetching project details:', err);
                this.error.set('Failed to load project details');
                this.loading.set(false);
            }
        });
    }

    goBack() {
        this.location.back();
    }
}
