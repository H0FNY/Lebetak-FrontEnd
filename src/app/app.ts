import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Navbar } from "./features/layouts/navbar/navbar";
import { RouterOutlet, Router } from '@angular/router';
import { FooterComponent } from './shared/components/footer/footer';
import { ChatService } from './core/services/chat.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ButtonModule, Navbar, RouterOutlet, FooterComponent, CommonModule], // Import PrimeNG Button
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'my-app';
  public chatService = inject(ChatService);
  private router = inject(Router);

  goToChat(chatId: number) {
    this.chatService.newNotification.set(null);
    this.router.navigate(['/chats', chatId]);
  }

  get isAdminRoute(): boolean {
    return this.router.url.startsWith('/admin');
  }
}