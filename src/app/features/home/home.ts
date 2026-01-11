import { Component, inject, OnInit } from '@angular/core';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpecialistService } from '../../core/services/specialist.service';
import { Specialist } from '../../core/models/specialist.models';
import { SpecialistCard } from '../specialist/specialistCard/specialist-card/specialist-card';
import { CompanyCard } from '../companies/companyCard/company-card/company-card';
import { CompanyService } from '../../core/services/company.service';
import { Company } from '../../core/models/company.models';
import { Router, RouterLink } from '@angular/router';
import { CreatePostComponent } from '../client/create-post/create-post.component';
import { AuthService } from '../../core/services/auth.service';
import { WorkerDashboardComponent } from '../worker/dashboard/worker-dashboard.component';
import { FaqComponent } from '../../shared/components/faq/faq';
import { AiChatService } from '../../core/services/ai-chat.service';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [SpecialistCard, CompanyCard, RouterLink, CreatePostComponent, CommonModule, WorkerDashboardComponent, FaqComponent, FormsModule],
  selector: 'app-home',
  templateUrl: './home.html',
  standalone: true
})
export class HomeComponent implements OnInit {
  readonly homeImage = signal('assets/images/SearchForEmployee.png');

  private specialistService = inject(SpecialistService);
  private router = inject(Router);
  specialists = signal<Specialist[]>([]);
  private companyService = inject(CompanyService);
  companies = signal<Company[]>([]);
  showPostModal = signal<boolean>(false);

  authService = inject(AuthService);
  currentUser = this.authService.currentUser;

  // AI Chat Logic
  private aiChatService = inject(AiChatService);
  isChatOpen = signal<boolean>(false);
  chatMessages = signal<{ role: 'user' | 'assistant'; content: string }[]>([]);
  currentMessage = signal<string>('');
  isChatLoading = signal<boolean>(false);

  reviews = signal([
    {
      id: 1,
      userName: 'أحمد محمد',
      rating: 5,
      comment: 'خدمة ممتازة وفنيين على أعلى مستوى من الاحترافية. أنصح بشدة بالتعامل معهم.',
      image: 'assets/images/reviews/ahmed.png'
    },
    {
      id: 2,
      userName: 'سارة محمود',
      rating: 4,
      comment: 'تجربة جيدة جداً، سرعة في الاستجابة ودقة في المواعيد. شكراً لكم.',
      image: 'assets/images/reviews/sara.png'
    },
    {
      id: 3,
      userName: 'خالد علي',
      rating: 5,
      comment: 'أفضل تطبيق لتقديم الخدمات المنزلية في مصر. وفر علي الكثير من الوقت والجهد.',
      image: 'assets/images/reviews/khaled.png'
    },
    {
      id: 4,
      userName: 'منى إبراهيم',
      rating: 5,
      comment: 'الفني كان محترفاً جداً وقام بإصلاح العطل في وقت قياسي. شكراً لبيتك.',
      image: 'assets/images/reviews/mona.png'
    }
  ]);

  toggleChat() {
    this.isChatOpen.update(v => !v);
  }

  sendMessage() {
    const msg = this.currentMessage().trim();
    if (!msg) return;

    // Add user message to UI
    this.chatMessages.update(msgs => [...msgs, { role: 'user', content: msg }]);
    this.currentMessage.set('');
    this.isChatLoading.set(true);

    // Prepare history for API
    // If you want a system prompt, you can prepend it here
    const history = [
      { role: 'system', content: 'You are a helpful AI assistant for a service platform called Lebetak.' },
      ...this.chatMessages()
    ];

    this.aiChatService.sendMessage(history).subscribe({
      next: (response) => {
        this.chatMessages.update(msgs => [...msgs, { role: 'assistant', content: response.reply }]);
        this.isChatLoading.set(false);
      },
      error: (err) => {
        console.error('AI Chat Error:', err);
        this.chatMessages.update(msgs => [...msgs, { role: 'assistant', content: 'عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي.' }]);
        this.isChatLoading.set(false);
      }
    });
  }

  ngOnInit(): void {
    if (this.authService.currentUserValue?.role === 'Admin') {
      this.router.navigate(['/admin']);
      return;
    }
    this.specialistService.getAllSpecialists().subscribe({
      next: (data) => {
        this.specialists.set(data);
      },
      error: (err) => {
        console.error('Error fetching specialists:', err);
      }
    });
    this.companyService.getAllCompanies().subscribe({
      next: (data) => {
        this.companies.set(data);
      },
      error: (err) => {
        console.error('Error fetching companies:', err);
      }
    });
  }
}