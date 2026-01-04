import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Notification } from '../models/notification.models';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private readonly API_URL = 'https://lebetakv1.runasp.net/api/Notification';
    private http = inject(HttpClient);

    getNotifications(): Observable<Notification[]> {
        return this.http.get<Notification[]>(`${this.API_URL}/notifications`);
    }

    markAsRead(notificationId: number): Observable<any> {
        return this.http.post(`${this.API_URL}/mark-as-read/${notificationId}`, {});
    }
}
