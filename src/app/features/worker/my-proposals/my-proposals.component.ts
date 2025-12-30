import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SpecialistService } from '../../../core/services/specialist.service';
import { ProposalViewDTO } from '../../../core/models/proposal.models';

@Component({
    selector: 'app-my-proposals',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './my-proposals.component.html',
    styleUrls: ['./my-proposals.component.css']
})
export class MyProposalsComponent implements OnInit {
    private specialistService = inject(SpecialistService);

    proposals = signal<ProposalViewDTO[]>([]);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    ngOnInit() {
        this.loadProposals();
    }

    loadProposals() {
        this.isLoading.set(true);
        this.specialistService.getMyProposals().subscribe({
            next: (data) => {
                this.proposals.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching proposals:', err);
                this.error.set('فشل تحميل العروض الخاصة بك.');
                this.isLoading.set(false);
            }
        });
    }

    getStatusText(statusName: string): string {
        return statusName === 'Choosed' ? 'مقبول / تم الاختيار' : 'قيد الانتظار';
    }

    getStatusClass(statusName: string): string {
        return statusName === 'Choosed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700';
    }
}
