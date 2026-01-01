import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoryViewDTO } from '../models/category.models';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private readonly API_URL = 'https://lebetakv1.runasp.net/api/Categories';
    private http = inject(HttpClient);

    getAllCategories(): Observable<CategoryViewDTO[]> {
        return this.http.get<CategoryViewDTO[]>(`${this.API_URL}/getAll`);
    }
}
