import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-worker-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div class="max-w-7xl mx-auto">
        <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg">
          <div class="p-6 bg-white border-b border-gray-200">
            <h1 class="text-3xl font-bold text-gray-900 mb-4">لوحة تحكم الفني</h1>
            <p class="text-gray-600">أهلاً بك في لوحة التحكم الخاصة بك. يمكنك هنا متابعة العروض والطلبات.</p>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <!-- Card 1 -->
              <div class="bg-blue-50 p-6 rounded-xl border border-blue-100">
                <h3 class="text-xl font-bold text-blue-800 mb-2">عروضي النشطة</h3>
                <p class="text-3xl font-bold text-blue-600">0</p>
              </div>

               <!-- Card 2 -->
              <div class="bg-green-50 p-6 rounded-xl border border-green-100">
                <h3 class="text-xl font-bold text-green-800 mb-2">المهام المكتملة</h3>
                <p class="text-3xl font-bold text-green-600">0</p>
              </div>

               <!-- Card 3 -->
              <div class="bg-purple-50 p-6 rounded-xl border border-purple-100">
                <h3 class="text-xl font-bold text-purple-800 mb-2">التقييم العام</h3>
                <p class="text-3xl font-bold text-purple-600">0.0</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class WorkerDashboardComponent { }
