export interface ChatMessage {
    id?: number;
    chatId: number;
    content: string;
    sentAt: string;
    isFromClient: boolean;
}

export interface Chat {
    id: number;
    clientId: string;
    workerId: string;
    clientName?: string;
    workerName?: string;
    clientPicUrl?: string;
    workerPicUrl?: string;
    messages?: ChatMessage[];
    lastMessage?: string;
    lastMessageTime?: string;
}

export interface ChatSummary {
    id: number;
    otherUserId: string;
    otherUserName: string;
    otherUserPicUrl: string;
    lastMessage: string;
    lastMessageTime: string;
    unreadCount?: number;
}
