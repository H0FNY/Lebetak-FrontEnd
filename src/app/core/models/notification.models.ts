export interface Notification {
    id: number;
    type: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    chatId: number | null;
    postId: number | null;
}
