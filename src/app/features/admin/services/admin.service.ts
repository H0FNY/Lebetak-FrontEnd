import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface AdminUser {
    id: string;
    name: string;
    userName: string;
    email: string;
    phone: string;
    role: string;
}

export interface AdminPost {
    id: number;
    title: string;
    userName: string;
    createdDate: string;
    status: string;
}

export interface AdminProposal {
    id: number;
    client: string;
    title: string;
    createdAt: string;
    status: string;
}

export interface AdminServiceItem {
    id: number;
    title: string;
    client: string;
    createdDate: string;
    company: string;
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'https://lebetakv1.runasp.net/api/Admin';

    getAllUsers(): Observable<AdminUser[]> {
        return this.http.get<AdminUser[]>(`${this.baseUrl}/allUsers`);
    }

    getAllPosts(): Observable<AdminPost[]> {
        return this.http.get<AdminPost[]>(`${this.baseUrl}/allPosts`);
    }

    getAllProposals(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/allProposals`);
    }

    getAllServices(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/allServices`);
    }
}
