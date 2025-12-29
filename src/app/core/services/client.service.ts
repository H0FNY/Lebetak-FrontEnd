import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, MyPostCard, PostCard, PostView, Urgency } from '../models/client.models';

@Injectable({
    providedIn: 'root'
})
export class ClientService {
    private http = inject(HttpClient);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';
    // private readonly API_URL = 'http://localhost:5291/api';
    getCategories(): Observable<Category[]> {
        return this.http.get<Category[]>(`${this.API_URL}/Categories/getAll`);
    }

    getUrgencyLevels(): Observable<Urgency[]> {
        return this.http.get<Urgency[]>(`${this.API_URL}/Urgency/getAll`);
    }

    addPost(postData: FormData): Observable<any> {
        return this.http.post(`${this.API_URL}/Client/add-post`, postData);
    }

    getMyPosts(): Observable<PostCard[]> {
        return this.http.get<PostCard[]>(`${this.API_URL}/Post/getMyPosts`);
    }

    getAllPosts(): Observable<PostCard[]> {
        return this.http.get<PostCard[]>(`${this.API_URL}/Post/getAll`);
    }

    getPostById(id: number): Observable<PostView> {
        return this.http.get<PostView>(`${this.API_URL}/Post/${id}`);
    }
}
