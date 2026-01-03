import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Specialist } from '../models/specialist.models';
import { ProposalAddDTO, ProposalViewDTO } from '../models/proposal.models';
import { MyProfileWorker } from '../models/worker.models';



@Injectable({
    providedIn: 'root'
})
export class SpecialistService {
    private http = inject(HttpClient);
    private readonly API_URL = 'https://lebetakv1.runasp.net/api';
    // private readonly API_URL = 'http://localhost:5291/api';

    getAllSpecialists(): Observable<Specialist[]> {
        return this.http.get<Specialist[]>(`${this.API_URL}/Worker/getAllCards`);
    }

    getSpecialistProfile(userId: string): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/Worker/get-worker-profile/${userId}`);
    }

    getProjectProfile(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/Worker/get-project-profile/${id}`);
    }

    getProposalsForPost(postId: number): Observable<ProposalViewDTO[]> {
        return this.http.get<ProposalViewDTO[]>(`${this.API_URL}/Proposal/getProposalsForPost/${postId}`);
    }

    acceptProposal(proposalId: number): Observable<string> {
        return this.http.post(`${this.API_URL}/Proposal/accept/${proposalId}`, {}, { responseType: 'text' });
    }

    getMyProposals(): Observable<ProposalViewDTO[]> {
        return this.http.get<ProposalViewDTO[]>(`${this.API_URL}/Proposal/getMyProposal`);
    }

    getProposalReview(proposalId: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/Proposal/review/${proposalId}`);
    }

    addProposal(proposal: ProposalAddDTO): Observable<any> {
        const formData = new FormData();
        formData.append('Description', proposal.Description);
        formData.append('Price', proposal.Price.toString());
        formData.append('PostId', proposal.PostId.toString());

        if (proposal.Files && proposal.Files.length > 0) {
            proposal.Files.forEach(file => {
                formData.append('Files', file);
            });
        }

        return this.http.post(`${this.API_URL}/Proposal/sendProposal`, formData, {
            responseType: 'text'
        });
    }

    getMyProfile(): Observable<MyProfileWorker> {
        return this.http.get<MyProfileWorker>(`${this.API_URL}/Worker/myProfile`);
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
        return this.http.post(`${this.API_URL}/Worker/add-project`, formData, { responseType: 'text' });
    }


}
