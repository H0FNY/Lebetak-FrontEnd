import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification } from '../../../core/models/notification.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [ButtonModule, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  router = inject(Router);
  currentUser = this.authService.currentUser;

  notifications: Notification[] = [];
  showNotifications = false;
  unreadCount = 0;

  ngOnInit() {
    this.authService.currentUser.subscribe(user => {
      if (user) {
        this.loadNotifications();
      } else {
        this.notifications = [];
        this.unreadCount = 0;
      }
    });
  }

  loadNotifications() {
    this.notificationService.getNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.updateUnreadCount();
      },
      error: (err) => console.error('Error loading notifications', err)
    });
  }

  updateUnreadCount() {
    this.unreadCount = this.notifications.filter(n => !n.isRead && !(n as any).IsRead).length;
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.loadNotifications();
    }
  }

  onNotificationClick(notification: Notification) {
    const isRead = notification.isRead || (notification as any).IsRead;
    if (!isRead) {
      this.notificationService.markAsRead(notification.id).subscribe(() => {
        notification.isRead = true;
        (notification as any).IsRead = true;
        this.updateUnreadCount();
      });
    }

    this.showNotifications = false;

    // Handle navigation
    const finalChatId = notification.chatId || (notification as any).ChatId;
    const finalPostId = notification.postId || (notification as any).PostId;

    if (!finalChatId && finalPostId) {
      this.router.navigate(['/ads', finalPostId]);
    } else if (finalChatId) {
      this.router.navigate(['/chats', finalChatId]);
    }
  }

  logout() {
    this.authService.logout();
  }
}