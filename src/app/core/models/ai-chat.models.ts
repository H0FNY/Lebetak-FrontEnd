export interface AIChatMessageDTO {
    role: string;
    content: string;
}

export interface ChatRequest {
    messages: AIChatMessageDTO[];
}

export interface ChatResponse {
    reply: string;
}
