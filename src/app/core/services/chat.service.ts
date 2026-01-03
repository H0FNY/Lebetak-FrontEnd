import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ChatMessage, ChatSummary } from '../models/chat.models';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private http = inject(HttpClient);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';

    // Real-time message updates
    messages = signal<ChatMessage[]>([]);
    activeChatId = signal<number | null>(null);

    // Notification signal
    newNotification = signal<any>(null);

    constructor() {
    }

    joinChat(chatId: number) {
        this.activeChatId.set(chatId);
        this.loadChatHistory(chatId);
    }

    sendMessage(chatId: number, content: string): Observable<ChatMessage> {
        return this.http.post<ChatMessage>(`${this.API_URL}/Chat/send/${chatId}`, { content }).pipe(
            tap(message => {
                const msgWithChatId = { ...message, chatId };
                this.messages.update(prev => [...prev, msgWithChatId]);
            })
        );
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
        return this.http.post<{ chatId: number }>(`${this.API_URL}/Chat/open-or-create`, { workerId }).pipe(
            map(response => response.chatId)
        );
    }

}
