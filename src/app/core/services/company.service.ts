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

    addProject(data: any): Observable<any> {
        const formData = new FormData();
        formData.append('TitleOfProject', data.titleOfProject);
        formData.append('DescriptionOfProject', data.descriptionOfProject);
        if (data.files && data.files.length > 0) {
            data.files.forEach((file: File) => {
                formData.append('Files', file);
            });
        }
        return this.http.post(`${this.API_URL}/Company/add-project`, formData, { responseType: 'text' });
    }
}
