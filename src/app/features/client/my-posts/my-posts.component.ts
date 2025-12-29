import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientService } from '../../../core/services/client.service';
import { Category, PostCard, Urgency } from '../../../core/models/client.models';
import { FormsModule } from '@angular/forms';

import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-my-posts',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './my-posts.component.html',
    styleUrls: ['./my-posts.component.css']
})
export class MyPostsComponent implements OnInit {
    private clientService = inject(ClientService);

    posts = signal<PostCard[]>([]);
    categories = signal<Category[]>([]);
    urgencyLevels = signal<Urgency[]>([]);

    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    // Filters
    searchQuery = signal<string>('');
    statusFilter = signal<string>('All');
    selectedCategory = signal<string | 'All'>('All');
    selectedUrgency = signal<string | 'All'>('All');

    // Computed filtered posts
    filteredPosts = computed(() => {
        let result = this.posts();

        // 1. Text Search (Title or Description)
        if (this.searchQuery()) {
            const query = this.searchQuery().toLowerCase();
            result = result.filter(p =>
                p.title.toLowerCase().includes(query) ||
                p.description.toLowerCase().includes(query)
            );
        }

        // 2. Status Filter
        if (this.statusFilter() !== 'All') {
            result = result.filter(p => p.postStatus === this.statusFilter());
        }

        // 3. Category Filter
        if (this.selectedCategory() !== 'All') {
            result = result.filter(p => p.categoryName === this.selectedCategory());
        }

        // 4. Urgency Filter
        if (this.selectedUrgency() !== 'All') {
            result = result.filter(p => p.urgencyLevel === this.selectedUrgency());
        }

        return result;
    });

    ngOnInit() {
        this.loadInitialData();
    }

    loadInitialData() {
        this.isLoading.set(true);

        // Load filters data
        this.clientService.getCategories().subscribe(cats => this.categories.set(cats));
        this.clientService.getUrgencyLevels().subscribe(urgs => this.urgencyLevels.set(urgs));

        // Load posts
        this.clientService.getMyPosts().subscribe({
            next: (data) => {
                console.log('My posts:', data);
                this.posts.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching my posts:', err);
                this.error.set('فشل تحميل الإعلانات. يرجى المحاولة مرة أخرى.');
                this.isLoading.set(false);
            }
        });
    }

    getUrgencyColor(level: string): string {
        if (level.includes('High') || level.includes('مستعجل')) return 'text-red-600 bg-red-50';
        if (level.includes('Medium') || level.includes('هام')) return 'text-yellow-600 bg-yellow-50';
        return 'text-green-600 bg-green-50';
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'Open': return 'bg-green-100 text-green-700 border-green-200';
            case 'InProgress': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Completed': return 'bg-gray-100 text-gray-700 border-gray-200';
            case 'Cancelled': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-600';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'Open': return 'مفتوح';
            case 'InProgress': return 'قيد التنفيذ';
            case 'Completed': return 'مكتمل';
            case 'Cancelled': return 'ملغي';
            default: return status;
        }
    }
}
