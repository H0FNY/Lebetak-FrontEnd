import { Component, OnInit, inject, signal } from '@angular/core';
import { Company } from '../../core/models/company.models';
import { CompanyService } from '../../core/services/company.service';
import { CompanyCard } from './companyCard/company-card/company-card';

@Component({
  selector: 'app-companies',
  templateUrl: './companies.html',
  styleUrl: './companies.css',
  standalone: true,
  imports: [CompanyCard]
})
export class CompaniesComponent implements OnInit {
  private companyService = inject(CompanyService);
  companies = signal<Company[]>([]);

  ngOnInit(): void {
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