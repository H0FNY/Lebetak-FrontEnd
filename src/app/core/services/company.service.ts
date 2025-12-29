import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Company, CompanyProfile, CompanyProject, ProjectDetails } from '../models/company.models';

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private http = inject(HttpClient);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';

    getAllCompanies(): Observable<Company[]> {
        return this.http.get<Company[]>(`${this.API_URL}/Company/getAllCards`);
    }

    getCompanyProfile(id: number): Observable<CompanyProfile> {
        return this.http.get<CompanyProfile>(`${this.API_URL}/Company/get-Company-profile/${id}`);
    }

    getCompanyProject(id: number): Observable<ProjectDetails> {
        return this.http.get<ProjectDetails>(`${this.API_URL}/Company/get-project-profile/${id}`);
    }
}
