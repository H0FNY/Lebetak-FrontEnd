export interface Category {
    id: number;
    name: string;
    icon: string | null;
}

export interface Urgency {
    id: number;
    title: string;
}

export interface CreatePostRequest {
    Title: string;
    Description: string;
    Location?: string;
    Latitude: number;
    Longitude: number;
    BudgetFrom: number;
    BudgetTo: number;
    UrgencyId: number;
    CategoryId: number;
    Images?: File[];
}

export interface MyPostCard {
    id: number;
    title: string;
    description: string;
    location: string | null;
    createdDate: string; // ISO string from backend
    budgetFrom: number;
    budgetTo: number;
    urgencyLevel: string;
    categoryName: string;
    postStatus: string;
}

export interface PostCard {
    id: number;
    clientName: string;
    clientPicUrl: string;
    title: string;
    description: string;
    location: string | null;
    createdDate: string;
    budgetFrom: number;
    budgetTo: number;
    urgencyLevel: string;
    categoryName: string;
    postStatus: string;
}

export interface PostView {
    id: number;
    title: string;
    description: string;
    location?: string;
    createdDate: string;
    latitude: number;
    longitude: number;
    budgetFrom: number;
    budgetTo: number;
    urgencyLevel: string;
    categoryName: string;
    postStatus: string;
    clientId: string;
    clientName: string;
    clientPicUrl: string;
    images?: string[];
}

export interface Rating {
    value: number;
    text: string;
    proposalId: number;
}
