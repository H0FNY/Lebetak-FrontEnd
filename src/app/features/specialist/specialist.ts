import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Specialist } from '../../core/models/specialist.models';
import { SpecialistService } from '../../core/services/specialist.service';
import { SpecialistCard } from './specialistCard/specialist-card/specialist-card';
import { ClientService } from '../../core/services/client.service';
import { Category } from '../../core/models/client.models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-specialists',
  templateUrl: './specialist.html',
  standalone: true,
  imports: [SpecialistCard, CommonModule, FormsModule]
})
export class SpecialistComponent implements OnInit {
  private specialistService = inject(SpecialistService);
  private clientService = inject(ClientService);

  specialists = signal<Specialist[]>([]);
  categories = signal<Category[]>([]);

  // Filter Signals
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('الكل');
  sortBy = signal<string>('experience'); // experience, price-low, price-high

  filteredSpecialists = computed(() => {
    let list = [...this.specialists()];

    // 1. Filter by Search Query
    if (this.searchQuery().trim()) {
      const q = this.searchQuery().toLowerCase();
      list = list.filter(s =>
        s.firstName.toLowerCase().includes(q) ||
        s.lastName.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q))
      );
    }

    // 2. Filter by Category
    if (this.selectedCategory() !== 'الكل') {
      list = list.filter(s => s.categoryName === this.selectedCategory());
    }

    // 3. Sorting
    if (this.sortBy() === 'experience') {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (this.sortBy() === 'price-low') {
      list.sort((a, b) => a.hourlyRate - b.hourlyRate);
    } else if (this.sortBy() === 'price-high') {
      list.sort((a, b) => b.hourlyRate - a.hourlyRate);
    }

    return list;
  });

  ngOnInit(): void {
    // Fetch Specialists
    this.specialistService.getAllSpecialists().subscribe({
      next: (data) => this.specialists.set(data),
      error: (err) => console.error('Error fetching specialists:', err)
    });

    // Fetch Categories
    this.clientService.getCategories().subscribe({
      next: (data) => this.categories.set(data),
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('الكل');
    this.sortBy.set('experience');
  }
}