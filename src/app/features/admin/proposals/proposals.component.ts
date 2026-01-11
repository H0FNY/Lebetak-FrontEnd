import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminProposal } from '../services/admin.service';

@Component({
  selector: 'app-admin-proposals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 class="text-xl font-bold text-gray-800">إدارة العروض</h2>
        
        <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <!-- Search Input -->
          <div class="relative flex-1 sm:w-72">
            <input 
              type="text" 
              [(ngModel)]="searchTerm"
              placeholder="بحث في الوصف..."
              class="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm bg-white"
            >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-3 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <!-- Status Filter -->
          <select 
            [(ngModel)]="selectedStatus"
            class="bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
          >
            <option value="">جميع الحالات</option>
            @for (status of statuses(); track status) {
              <option [value]="status">{{ status }}</option>
            }
          </select>
        </div>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div class="overflow-x-auto">
          <table class="w-full text-right">
            <thead class="bg-gray-50 border-b border-gray-100">
              <tr>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">الوصف</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">العميل</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">تاريخ الإنشاء</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">الحالة</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (proposal of filteredProposals(); track proposal.id) {
                <tr class="hover:bg-gray-50 transition-colors">
                  <td class="px-6 py-4 text-sm text-gray-800 font-medium">{{ proposal.title }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ proposal.client }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ proposal.createdAt | date:'medium' }}</td>
                  <td class="px-6 py-4">
                    <span [class]="getStatusBadgeClass(proposal.status)">
                      {{ proposal.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-center">
                    <button 
                      (click)="deleteProposal(proposal.id)"
                      class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center justify-center"
                      title="حذف العرض"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-gray-500 italic">
                    لا يوجد عروض تطابق البحث
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ProposalsComponent implements OnInit {
  private adminService = inject(AdminService);
  proposals = signal<AdminProposal[]>([]);
  searchTerm = signal<string>('');
  selectedStatus = signal<string>('');

  statuses = computed(() => {
    const allStatuses = this.proposals().map(p => p.status);
    return Array.from(new Set(allStatuses));
  });

  filteredProposals = computed(() => {
    let list = this.proposals();
    const search = this.searchTerm().toLowerCase().trim();
    const status = this.selectedStatus();

    if (status) {
      list = list.filter(p => p.status === status);
    }

    if (search) {
      list = list.filter(p =>
        p.title.toLowerCase().includes(search) ||
        p.client.toLowerCase().includes(search)
      );
    }

    return list;
  });

  ngOnInit() {
    this.loadProposals();
  }

  loadProposals() {
    this.adminService.getAllProposals().subscribe({
      next: (data) => {
        this.proposals.set(data);
      },
      error: (err) => console.error('Error fetching proposals', err)
    });
  }

  deleteProposal(id: number) {
    if (confirm('هل أنت متأكد من حذف هذا العرض؟')) {
      this.adminService.deleteProposal(id).subscribe({
        next: () => {
          this.proposals.update(proposals => proposals.filter(p => p.id !== id));
          alert('تم حذف العرض بنجاح');
        },
        error: (err) => {
          console.error('Error deleting proposal', err);
          alert('فشل حذف العرض. يرجى المحاولة مرة أخرى.');
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    const base = "px-3 py-1 rounded-full text-xs font-semibold";
    return `${base} bg-blue-50 text-blue-600 border border-blue-200`;
  }
}
