import { Component, OnInit, inject, signal } from '@angular/core';
import { Specialist } from '../../core/models/specialist.models';
import { SpecialistService } from '../../core/services/specialist.service';
import { SpecialistCard } from './specialistCard/specialist-card/specialist-card';

@Component({
  selector: 'app-specialists',
  templateUrl: './specialist.html',
  standalone: true,
  imports: [SpecialistCard]
})
export class SpecialistComponent implements OnInit {
  private specialistService = inject(SpecialistService);
  specialists = signal<Specialist[]>([]);

  ngOnInit(): void {
    this.specialistService.getAllSpecialists().subscribe({
      next: (data) => {
        this.specialists.set(data);
      },
      error: (err) => {
        console.error('Error fetching specialists:', err);
      }
    });
  }
}