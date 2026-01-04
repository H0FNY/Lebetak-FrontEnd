import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ChatMessage, ChatSummary } from '../models/chat.models';
import { SignalRService } from './signalr.service';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private http = inject(HttpClient);
    private signalRService = inject(SignalRService);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';

    // Real-time message updates
    messages = signal<ChatMessage[]>([]);
    activeChatId = signal<number | null>(null);

    // Notification signal
    newNotification = signal<any>(null);

    // SignalR connection status
    signalRConnected = signal<boolean>(false);

    constructor() {
        this.initializeSignalR();
    }

    /**
     * Initialize SignalR connection
     */
    private initializeSignalR() {
        this.signalRService.initConnection()
            .then(() => {
                this.signalRConnected.set(true);
                // Setup real-time message callback
                this.signalRService.onReceiveMessage((message: any) => {
                    this.messages.update(prev => [...prev, {
                        id: message.id,
                        chatId: message.chatId,
                        content: message.content,
                        sentAt: message.sentAt,
                        isFromClient: message.isFromClient
                    }]);
                });
            })
            .catch(err => {
                console.error('Failed to initialize SignalR:', err);
                this.signalRConnected.set(false);
            });
    }

    async joinChat(chatId: number) {
        this.activeChatId.set(chatId);
        await this.loadChatHistory(chatId);
        
        // Join the chat room via SignalR
        if (this.signalRConnected()) {
            try {
                await this.signalRService.joinChat(chatId);
            } catch (err) {
                console.error('Error joining chat via SignalR:', err);
            }
        }
    }

    sendMessage(chatId: number, content: string): Observable<void> {
        return new Observable(observer => {
            if (this.signalRConnected()) {
                this.signalRService.sendMessage(chatId, content)
                    .then(() => {
                        observer.next();
                        observer.complete();
                    })
                    .catch(err => {
                        console.error('Error sending message:', err);
                        observer.error(err);
                    });
            } else {
                // Fallback to HTTP if SignalR is not connected
                this.http.post<ChatMessage>(`${this.API_URL}/Chat/send/${chatId}`, { content }).pipe(
                    tap(message => {
                        const msgWithChatId = { ...message, chatId };
                        this.messages.update(prev => [...prev, msgWithChatId]);
                    })
                ).subscribe({
                    next: () => {
                        observer.next();
                        observer.complete();
                    },
                    error: (err) => observer.error(err)
                });
            }
        });
    }

    private loadChatHistory(chatId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            this.http.get<ChatMessage[]>(`${this.API_URL}/Chat/messages/${chatId}`).subscribe({
                next: (msgs) => {
                    this.messages.set(msgs);
                    resolve();
                },
                error: (err) => {
                    console.error('Error loading history:', err);
                    reject(err);
                }
            });
        });
    }

    getChatList(): Observable<ChatSummary[]> {
        return this.http.get<ChatSummary[]>(`${this.API_URL}/Chat/my-chats`);
    }

    async getOrCreateChat(workerId: string): Promise<number> {
        if (this.signalRConnected()) {
            try {
                return await this.signalRService.createOrGetChat(workerId);
            } catch (err) {
                console.error('Error creating chat via SignalR:', err);
                // Fallback to HTTP
                return this.http.post<{ chatId: number }>(`${this.API_URL}/Chat/open-or-create`, { workerId }).pipe(
                    map(response => response.chatId)
                ).toPromise().then(chatId => chatId || 0);
            }
        } else {
            // Use HTTP if SignalR is not connected
            return this.http.post<{ chatId: number }>(`${this.API_URL}/Chat/open-or-create`, { workerId }).pipe(
                map(response => response.chatId)
            ).toPromise().then(chatId => chatId || 0);
        }
    }

    /**
     * Cleanup on service destruction
     */
    ngOnDestroy() {
        this.signalRService.offReceiveMessage();
        this.signalRService.disconnect();
    }

}
