import { Component, inject, OnInit } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpecialistService } from '../../core/services/specialist.service';
import { Specialist } from '../../core/models/specialist.models';
import { SpecialistCard } from '../specialist/specialistCard/specialist-card/specialist-card';
import { CompanyCard } from '../companies/companyCard/company-card/company-card';
import { CompanyService } from '../../core/services/company.service';
import { Company } from '../../core/models/company.models';
import { RouterLink } from '@angular/router';
import { CreatePostComponent } from '../client/create-post/create-post.component';
import { AuthService } from '../../core/services/auth.service';
import { WorkerDashboardComponent } from '../worker/dashboard/worker-dashboard.component';
import { FaqComponent } from '../../shared/components/faq/faq';

@Component({
  imports: [SpecialistCard, CompanyCard, RouterLink, CreatePostComponent, CommonModule, WorkerDashboardComponent, FaqComponent],
  selector: 'app-home',
  templateUrl: './home.html',
  standalone: true
})
export class HomeComponent implements OnInit {
  readonly homeImage = signal('assets/images/SearchForEmployee.png');

  private specialistService = inject(SpecialistService);
  specialists = signal<Specialist[]>([]);
  private companyService = inject(CompanyService);
  companies = signal<Company[]>([]);
  showPostModal = signal<boolean>(false);

  authService = inject(AuthService);
  currentUser = this.authService.currentUser;

  ngOnInit(): void {
    this.specialistService.getAllSpecialists().subscribe({
      next: (data) => {
        this.specialists.set(data);
      },
      error: (err) => {
        console.error('Error fetching specialists:', err);
      }
    });
    this.companyService.getAllCompanies().subscribe({
      next: (data) => {
        this.companies.set(data);
      },
      error: (err) => {
        console.error('Error fetching companies:', err);
      }
    });
  }
}