import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientService } from '../../../core/services/client.service';
import { Category, PostCard, Urgency } from '../../../core/models/client.models';

@Component({
    selector: 'app-ads',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './ads.component.html',
    styleUrls: ['./ads.component.css']
})
export class AdsComponent implements OnInit {
    private clientService = inject(ClientService);

    posts = signal<PostCard[]>([]);
    categories = signal<Category[]>([]);
    urgencyLevels = signal<Urgency[]>([]);

    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    // Filters
    searchQuery = signal<string>('');
    selectedCategory = signal<string | 'All'>('All');
    selectedUrgency = signal<string | 'All'>('All');

    // Computed filtered posts
    filteredPosts = computed(() => {
        let result = this.posts();

        // 1. Search Query
        if (this.searchQuery()) {
            const query = this.searchQuery().toLowerCase();
            result = result.filter(p =>
                p.title.toLowerCase().includes(query) ||
                p.description.toLowerCase().includes(query)
            );
        }

        // 2. Category Filter
        if (this.selectedCategory() !== 'All') {
            result = result.filter(p => p.categoryName === this.selectedCategory());
        }

        // 3. Urgency Filter
        if (this.selectedUrgency() !== 'All') {
            // Backend returns English strings typically, assuming urgencyLevel matches urgency.title
            // If IDs are better, we can switch, but user asked for strings in DTO.
            // Let's assume exact match for now.
            result = result.filter(p => p.urgencyLevel === this.selectedUrgency());
        }

        return result;
    });

    ngOnInit() {
        this.loadInitialData();
    }

    loadInitialData() {
        this.isLoading.set(true);

        // ForkJoin-like pattern manually or sequential
        this.clientService.getCategories().subscribe(cats => this.categories.set(cats));
        this.clientService.getUrgencyLevels().subscribe(urgs => this.urgencyLevels.set(urgs));

        this.clientService.getAllPosts().subscribe({
            next: (data) => {
                console.log(data);
                this.posts.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching ads:', err);
                this.error.set('فشل تحميل الإعلانات. يرجى المحاولة مرة أخرى.');
                this.isLoading.set(false);
            }
        });
    }

    // Helpers mainly for styling
    getUrgencyColor(level: string): string {
        // Just a rough guess or need mapping
        if (level.includes('High') || level.includes('مستعجل')) return 'text-red-600 bg-red-50';
        if (level.includes('Medium') || level.includes('هام')) return 'text-yellow-600 bg-yellow-50';
        return 'text-green-600 bg-green-50';
    }
}
