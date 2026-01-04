import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as signalR from '@microsoft/signalr';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SignalRService {

    private authService = inject(AuthService);
    private platformId = inject(PLATFORM_ID);

    private connection: signalR.HubConnection | null = null;
    connectionStatus = signal<'disconnected' | 'connecting' | 'connected'>('disconnected');

    private readonly HUB_URL = 'https://lebetakv1.runasp.net/chatHub';
    // private readonly HUB_URL = 'https://localhost:7124/chatHub';

    // ================= Init =================
    async initConnection(): Promise<void> {

        if (!isPlatformBrowser(this.platformId)) {
            console.warn('SignalR skipped (SSR)');
            return;
        }

        if (this.connection?.state === signalR.HubConnectionState.Connected) {
            return;
        }

        this.connectionStatus.set('connecting');

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(this.HUB_URL, {
                accessTokenFactory: () => this.authService.getToken() || ''
            })
            .withAutomaticReconnect([0, 2000, 5000, 10000])
            .build();

        this.connection.onreconnecting(() => {
            this.connectionStatus.set('connecting');
            console.log('SignalR reconnecting...');
        });

        this.connection.onreconnected(() => {
            this.connectionStatus.set('connected');
            console.log('SignalR reconnected');
        });

        this.connection.onclose(() => {
            this.connectionStatus.set('disconnected');
            console.log('SignalR disconnected');
        });

        try {
            await this.connection.start();
            this.connectionStatus.set('connected');
            console.log('SignalR connected');
        } catch (err) {
            this.connectionStatus.set('disconnected');
            console.error('SignalR start failed', err);
            throw err;
        }
    }

    // ================= Chat =================
    async joinChat(chatId: number): Promise<void> {
        if (!this.connection) throw 'SignalR not initialized';
        await this.connection.invoke('JoinChat', chatId);
    }

    async sendMessage(chatId: number, content: string): Promise<void> {
        if (!this.connection) throw 'SignalR not initialized';
        await this.connection.invoke('SendMessage', chatId, content);
    }

    async createOrGetChat(workerId: string): Promise<number> {
        if (!this.connection) throw 'SignalR not initialized';
        return await this.connection.invoke<number>('CreateOrGetChat', workerId);
    }

    onReceiveMessage(callback: (msg: any) => void): void {
        this.connection?.on('ReceiveMessage', callback);
    }

    offReceiveMessage(): void {
        this.connection?.off('ReceiveMessage');
    }

    async disconnect(): Promise<void> {
        if (this.connection) {
            await this.connection.stop();
            this.connectionStatus.set('disconnected');
        }
    }

    isConnected(): boolean {
        return this.connection?.state === signalR.HubConnectionState.Connected;
    }
}