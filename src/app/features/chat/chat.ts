import { Component, OnInit, inject, signal, computed, effect, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { ChatMessage, ChatSummary } from '../../core/models/chat.models';

@Component({
    selector: 'app-chat',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './chat.html',
    styleUrl: './chat.css'
})
export class ChatComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    public chatService = inject(ChatService);
    private authService = inject(AuthService);

    @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

    chatList = signal<ChatSummary[]>([]);
    activeChat = signal<ChatSummary | null>(null);
    newMessage = signal<string>('');
    currentUserId = signal<string | null>(null);

    constructor() {
        this.currentUserId.set(this.authService.currentUserValue?.id || null);

        // Auto-scroll when messages update
        effect(() => {
            this.chatService.messages();
            this.scrollToBottom();
        });
    }

    isClient(): boolean {
        return this.authService.currentUserValue?.role === 'Client';
    }

    ngOnInit() {
        this.loadChats();

        this.route.paramMap.subscribe(params => {
            const chatId = Number(params.get('id'));
            if (chatId) {
                this.selectChatById(chatId);
            }
        });
    }

    loadChats() {
        this.chatService.getChatList().subscribe({
            next: (list) => {
                this.chatList.set(list);
                // Check if there is an active route param to select
                const chatId = Number(this.route.snapshot.paramMap.get('id'));
                if (chatId) {
                    this.selectChatById(chatId);
                }
            },
            error: (err) => console.error('Error loading chats:', err)
        });
    }

    selectChatById(id: number) {
        this.chatService.joinChat(id);
        // Find in list to set as active
        const chat = this.chatList().find(c => c.id === id);
        if (chat) {
            this.activeChat.set(chat);
        } else {
            // If not in list, fetch summary or handle
        }
    }

    sendMessage() {
        const content = this.newMessage().trim();
        const chatId = this.chatService.activeChatId();
        if (content && chatId) {
            this.chatService.sendMessage(chatId, content).subscribe({
                next: () => {
                    this.newMessage.set('');
                },
                error: (err) => {
                    console.error('Failed to send message:', err);
                }
            });
        }
    }

    private scrollToBottom(): void {
        try {
            setTimeout(() => {
                this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
            }, 100);
        } catch (err) { }
    }
}
