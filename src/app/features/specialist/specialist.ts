import { Component } from '@angular/core';
import { signal } from '@angular/core';
import { Specialist } from '../../core/models/specialist.models';

@Component({
  selector: 'app-specialists',
  templateUrl: './specialist.html',
  standalone: true,
  imports: [] 
})
export class SpecialistComponent {
  specialists: Specialist[] = [
    {
      id: 1,
      name: 'محمد علي',
      specialty: 'مطور برمجيات',
      rating: 4.8,
    reviews: 89,
    location: 'أسوان'
    },
    {
      id: 2,
      name: 'محمد علي',
      specialty: 'مطور برمجيات',
      rating: 4.8,
    reviews: 89,
    location: 'أسوان'
    }
  ];
readonly specialistImage = signal('assets/images/HeaderImg.jpg');
}