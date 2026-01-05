import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ChatRequest, ChatResponse, AIChatMessageDTO } from '../models/ai-chat.models';

@Injectable({
    providedIn: 'root'
})
export class AiChatService {
    private readonly API_URL = 'https://lebetakv1.runasp.net/api/AIChat';
    private http = inject(HttpClient);

    sendMessage(messages: AIChatMessageDTO[]): Observable<ChatResponse> {
        const request: ChatRequest = { messages };
        return this.http.post<ChatResponse>(`${this.API_URL}`, request);
    }
}
