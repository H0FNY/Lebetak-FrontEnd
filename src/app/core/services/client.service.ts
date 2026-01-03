import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, MyPostCard, PostCard, PostView, Rating, Urgency } from '../models/client.models';
import { ServiceQuestion, ServiceAddDTO, ServiceListItem, ServiceProfile } from '../models/service.models';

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

    getQuestionsForCategory(categoryId: number): Observable<ServiceQuestion[]> {
        return this.http.get<ServiceQuestion[]>(`${this.API_URL}/Service/GetQuestionsForCategory/${categoryId}`);
    }

    addService(serviceData: ServiceAddDTO): Observable<any> {
        const formData = new FormData();
        formData.append('Description', serviceData.description);
        formData.append('PreferredTime', serviceData.preferredTime);
        formData.append('CompanyId', serviceData.companyId.toString());

        serviceData.answers.forEach((answer, index) => {
            formData.append(`Answers[${index}].QuestionId`, answer.questionId.toString());
            formData.append(`Answers[${index}].OptionId`, answer.optionId.toString());
        });

        if (serviceData.images && serviceData.images.length > 0) {
            serviceData.images.forEach(image => {
                formData.append('Images', image);
            });
        }

        return this.http.post(`${this.API_URL}/Client/add-service`, formData);
    }

    getAllForClient(): Observable<ServiceListItem[]> {
        return this.http.get<ServiceListItem[]>(`${this.API_URL}/Service/getAllForClient`);
    }

    getAllForCompany(): Observable<ServiceListItem[]> {
        return this.http.get<ServiceListItem[]>(`${this.API_URL}/Service/getAllForCompany`);
    }

    getServiceById(id: number): Observable<ServiceProfile> {
        return this.http.get<ServiceProfile>(`${this.API_URL}/Service/getById/${id}`);
    }

    finishPost(postId: number): Observable<string> {
        return this.http.post(`${this.API_URL}/Client/finishPost/${postId}`, {}, { responseType: 'text' });
    }

    makeReview(rating: Rating): Observable<string> {
        return this.http.post(`${this.API_URL}/Client/makeReview/${rating.proposalId}`, {
            value: rating.value,
            text: rating.text
        }, { responseType: 'text' });
    }
}
