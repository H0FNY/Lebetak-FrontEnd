import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Specialist } from '../models/specialist.models';
import { ProposalAddDTO, ProposalViewDTO } from '../models/proposal.models';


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

    addProposal(proposalData: FormData): Observable<string> {



        return this.http.post(`${this.API_URL}/Proposal/sendProposal`, proposalData, { responseType: 'text' });
    }

}
