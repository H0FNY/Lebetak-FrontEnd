import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService, AdminUser } from '../services/admin.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="space-y-6">
      <div class="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 class="text-xl font-bold text-gray-800">إدارة المستخدمين</h2>
        
        <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <!-- Search Input -->
          <div class="relative flex-1 sm:w-72">
            <input 
              type="text" 
              [(ngModel)]="searchTerm"
              placeholder="بحث بالاسم، البريد أو الهاتف..."
              class="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm bg-white"
            >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-3 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <!-- Role Filter -->
          <select 
            [(ngModel)]="selectedRole"
            class="bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
          >
            <option value="">جميع الأدوار</option>
            <option value="Admin">مشرف</option>
            <option value="Owner">مالك</option>
            <option value="Worker">عامل</option>
            <option value="Client">عميل</option>
          </select>
        </div>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div class="overflow-x-auto">
          <table class="w-full text-right">
            <thead class="bg-gray-50 border-b border-gray-100">
              <tr>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">الاسم</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">اسم المستخدم</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">البريد الإلكتروني</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">رقم الهاتف</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600">الدور</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600 text-center">التفعيل</th>
                <th class="px-6 py-4 text-sm font-semibold text-gray-600 text-center">التفاصيل</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (user of filteredUsers(); track user.id) {
                <tr class="hover:bg-gray-50 transition-colors">
                  <td class="px-6 py-4 text-sm text-gray-800 font-medium">{{ user.name }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ user.userName }}</td>
                  
                  <td class="px-6 py-4 text-sm text-gray-600">{{ user.email }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600" dir="ltr">{{ user.phone }}</td>
                  <td class="px-6 py-4">
                    <span [class]="getRoleBadgeClass(user.role)">
                      {{ getRoleLabel(user.role) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-center">
                    <button 
                      (click)="toggleEmailNotifications(user)"
                      [disabled]="isToggling()"
                      [class]="user.isEmailDesibled ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'"
                      class="px-3 py-1.5 rounded-lg border text-xs font-medium transition-all flex items-center gap-2 mx-auto"
                    >
                      @if (user.isEmailDesibled) {
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                        عطل
                      } @else {
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        فعل
                      }
                    </button>
                  </td>
                  <td class="px-6 py-4 text-center">
                    <button 
                      [routerLink]="['/admin/users', user.id]"
                      class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center justify-center bg-blue-50/50"
                      title="عرض الملف الشخصي"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <span class="mr-2 text-xs font-bold">عرض</span>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="px-6 py-10 text-center text-gray-500 italic">
                    لا يوجد مستخدمين يطابقون البحث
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
export class UsersComponent implements OnInit {
  private adminService = inject(AdminService);
  users = signal<AdminUser[]>([]);
  searchTerm = signal<string>('');
  selectedRole = signal<string>('');
  isToggling = signal<boolean>(false);

  filteredUsers = computed(() => {
    let list = this.users();
    const search = this.searchTerm().toLowerCase().trim();
    const role = this.selectedRole();

    if (role) {
      list = list.filter(u => u.role === role);
    }

    if (search) {
      list = list.filter(u =>
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.phone.includes(search) ||
        u.userName.toLowerCase().includes(search)
      );
    }

    return list;
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getAllUsers().subscribe({
      next: (data) => this.users.set(data),
      error: (err) => console.error('Error fetching users', err)
    });
  }

  toggleEmailNotifications(user: AdminUser) {
    this.isToggling.set(true);
    const request = user.isEmailDesibled
      ? this.adminService.enableUserEmail(user.id)
      : this.adminService.disableUserEmail(user.id);

    request.subscribe({
      next: (res) => {
        console.log(res);
        this.users.update(users =>
          users.map(u => u.id === user.id ? { ...u, isEmailDesibled: !u.isEmailDesibled } : u)
        );
        this.isToggling.set(false);
      },
      error: (err) => {
        console.error('Error toggling email notifications', err);
        this.isToggling.set(false);
      }
    });
  }

  getRoleBadgeClass(role: string): string {
    const base = "px-3 py-1 rounded-full text-xs font-semibold";
    switch (role) {
      case 'Admin': return `${base} bg-purple-100 text-purple-700`;
      case 'Owner': return `${base} bg-blue-100 text-blue-700`;
      case 'Worker': return `${base} bg-orange-100 text-orange-700`;
      case 'Client': return `${base} bg-green-100 text-green-700`;
      default: return `${base} bg-gray-100 text-gray-700`;
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'Admin': return 'مشرف';
      case 'Owner': return 'مالك';
      case 'Worker': return 'عامل';
      case 'Client': return 'عميل';
      default: return role;
    }
  }
}
