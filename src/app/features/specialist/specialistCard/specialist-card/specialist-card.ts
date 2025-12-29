import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Specialist } from '../../../../core/models/specialist.models';

@Component({
  selector: 'app-specialist-card',
  standalone: true,
  imports: [],
  templateUrl: './specialist-card.html',
  styleUrl: './specialist-card.css',
})
export class SpecialistCard {
  @Input({ required: true }) specialist!: Specialist;
  private router = inject(Router);

  onViewProfile() {
    this.router.navigate(['/specialist', this.specialist.userId]);
  }
}
