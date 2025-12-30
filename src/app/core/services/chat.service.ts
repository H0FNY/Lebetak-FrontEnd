import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { Observable, BehaviorSubject, from } from 'rxjs';
import { Chat, ChatMessage, ChatSummary } from '../models/chat.models';
import { AuthService } from './auth.service';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private platformId = inject(PLATFORM_ID);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';
    private readonly HUB_URL = 'https://lebetakv1.runasp.net/chatHub';

    private hubConnection: signalR.HubConnection | null = null;

    // Real-time message updates
    messages = signal<ChatMessage[]>([]);
    activeChatId = signal<number | null>(null);

    // Notification signal
    newNotification = signal<any>(null);

    constructor() {
        if (isPlatformBrowser(this.platformId)) {
            this.authService.isAuthenticated$.subscribe(isAuth => {
                if (isAuth) {
                    this.initSignalR();
                } else {
                    this.stopSignalR();
                }
            });
        }
    }

    private initSignalR() {
        const token = this.authService.getToken();
        if (!token) return;

        this.hubConnection = new signalR.HubConnectionBuilder()
            .withUrl(this.HUB_URL, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Information)
            .build();

        this.hubConnection.start()
            .then(() => console.log('SignalR Connected!'))
            .catch(err => console.error('SignalR Connection Error: ', err));

        this.hubConnection.on('ReceiveMessage', (message: ChatMessage) => {
            if (this.activeChatId() === message.chatId) {
                this.messages.update(prev => [...prev, message]);
            }
        });

        this.hubConnection.on('NewNotification', (notification: any) => {
            this.newNotification.set(notification);
            // Auto-hide notification after 5 seconds
            setTimeout(() => this.newNotification.set(null), 5000);
        });
    }

    private stopSignalR() {
        if (this.hubConnection) {
            this.hubConnection.stop()
                .then(() => console.log('SignalR Disconnected'))
                .catch(err => console.error('Error stopping SignalR:', err));
            this.hubConnection = null;
        }
    }

    async joinChat(chatId: number) {
        if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
            await this.hubConnection.invoke('JoinChat', chatId);
            this.activeChatId.set(chatId);
            this.loadChatHistory(chatId);
        }
    }

    async sendMessage(chatId: number, content: string) {
        if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
            try {
                await this.hubConnection.invoke('SendMessage', chatId, content);
            } catch (err) {
                console.error('Error sending message via Hub:', err);
            }
        }
    }

    private loadChatHistory(chatId: number) {
        this.http.get<ChatMessage[]>(`${this.API_URL}/Chat/messages/${chatId}`).subscribe({
            next: (msgs) => this.messages.set(msgs),
            error: (err) => console.error('Error loading history:', err)
        });
    }

    getChatList(): Observable<ChatSummary[]> {
        return this.http.get<ChatSummary[]>(`${this.API_URL}/Chat/my-chats`);
    }

    getOrCreateChat(workerId: string): Observable<number> {
        if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
            return from(this.hubConnection.invoke<number>('CreateOrGetChat', workerId));
        }
        // Fallback to HTTP if hub is not ready, though Hub is preferred now
        return this.http.post<number>(`${this.API_URL}/Chat/get-or-create-id`, { workerId });
    }
}
