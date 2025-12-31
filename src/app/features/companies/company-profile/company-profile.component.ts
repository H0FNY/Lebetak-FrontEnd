import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyService } from '../../../core/services/company.service';
import { CompanyProfile } from '../../../core/models/company.models';
import { RequestServiceComponent } from '../request-service/request-service';

@Component({
    selector: 'app-company-profile',
    standalone: true,
    imports: [CommonModule, RequestServiceComponent],
    templateUrl: './company-profile.html',
    styleUrls: ['./company-profile.css']
})
export class CompanyProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    router = inject(Router);
    private companyService = inject(CompanyService);

    company = signal<CompanyProfile | null>(null);
    loading = signal<boolean>(true);
    error = signal<string | null>(null);
    showRequestModal = signal<boolean>(false);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.fetchProfile(Number(id));
        } else {
            this.error.set('Invalid company ID');
            this.loading.set(false);
        }
    }

    fetchProfile(id: number) {
        this.companyService.getCompanyProfile(id).subscribe({
            next: (data) => {
                this.company.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error fetching company profile:', err);
                this.error.set('Failed to load company data');
                this.loading.set(false);
            }
        });
    }
}
