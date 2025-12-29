import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Company } from '../../../../core/models/company.models';

@Component({
    selector: 'app-company-card',
    standalone: true,
    imports: [],
    templateUrl: './company-card.html',
    styleUrl: './company-card.css'
})
export class CompanyCard {
    @Input({ required: true }) company!: Company;

    constructor(private router: Router) { }

    onViewProfile() {
        this.router.navigate(['/companies', this.company.id]);
    }
}
