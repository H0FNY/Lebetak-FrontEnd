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
    isEmailDesibled: boolean;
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

export interface DetailedAdminUser {
    id: string;
    email: string;
    userName: string;
    phone: string;
    name: string;
    profileImage: string;
    location: {
        city: string;
        region: string;
        street: string;
        apartmentNumber: string;
    };
    fssn: string;
    bssn: string;
    role: string;
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'https://lebetakv1.runasp.net/api/Admin';
    // private readonly baseUrl = "https://localhost:7124/api/Admin";

    getAllUsers(): Observable<AdminUser[]> {
        return this.http.get<AdminUser[]>(`${this.baseUrl}/allUsers`);
    }

    getUserProfile(id: string): Observable<DetailedAdminUser> {
        return this.http.get<DetailedAdminUser>(`${this.baseUrl}/userProfile/${id}`);
    }

    disableUserEmail(id: string): Observable<string> {
        return this.http.post(`${this.baseUrl}/disableEmail/${id}`, {}, { responseType: 'text' });
    }

    enableUserEmail(id: string): Observable<string> {
        return this.http.post(`${this.baseUrl}/enableEmail/${id}`, {}, { responseType: 'text' });
    }

    getAllPosts(): Observable<AdminPost[]> {
        return this.http.get<AdminPost[]>(`${this.baseUrl}/allPosts`);
    }

    deletePost(id: number): Observable<string> {
        return this.http.delete(`${this.baseUrl}/deletePost/${id}`, { responseType: 'text' });
    }

    getAllProposals(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/allProposals`);
    }

    deleteProposal(id: number): Observable<string> {
        return this.http.delete(`${this.baseUrl}/deleteProposal/${id}`, { responseType: 'text' });
    }

    getAllServices(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/allServices`);
    }

    deleteService(id: number): Observable<string> {
        return this.http.delete(`${this.baseUrl}/deleteService/${id}`, { responseType: 'text' });
    }
}
