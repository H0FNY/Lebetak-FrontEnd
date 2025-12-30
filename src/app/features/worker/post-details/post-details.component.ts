import { Component, OnInit, inject, signal, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { ChatService } from '../../../core/services/chat.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ClientService } from '../../../core/services/client.service';
import { AuthService } from '../../../core/services/auth.service';
import { PostView } from '../../../core/models/client.models';
import { SpecialistService } from '../../../core/services/specialist.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProposalAddDTO, ProposalViewDTO } from '../../../core/models/proposal.models';



@Component({
    selector: 'app-post-details',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule],
    templateUrl: './post-details.component.html',
    styleUrls: ['./post-details.component.css']
})
export class PostDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private clientService = inject(ClientService);
    private sanitizer = inject(DomSanitizer);
    private authService = inject(AuthService);
    private specialistService = inject(SpecialistService);
    private chatService = inject(ChatService);
    private router = inject(Router);

    post = signal<PostView | null>(null);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);
    isClient = signal<boolean>(false);
    showProposalForm = signal<boolean>(false);
    proposalFiles: File[] = [];
    proposals = signal<ProposalViewDTO[]>([]);
    currentUserId = signal<string | null>(null);
    hasAcceptedProposal = signal<boolean>(false);

    // Alert Signals
    alertMessage = signal<string | null>(null);
    alertType = signal<'success' | 'error'>('success');
    showCustomAlert = signal<boolean>(false);
    safeMapUrl = signal<SafeResourceUrl | null>(null);
    backLink = computed(() => this.isClient() ? '/my-posts' : '/ads');

    private alertTimeout: any;

    showAlert(message: string, type: 'success' | 'error' = 'success') {
        if (this.alertTimeout) clearTimeout(this.alertTimeout);

        this.alertMessage.set(message);
        this.alertType.set(type);
        this.showCustomAlert.set(true);

        this.alertTimeout = setTimeout(() => {
            this.showCustomAlert.set(false);
        }, 5000);
    }





    proposalForm = new FormGroup({
        description: new FormControl('', [Validators.required, Validators.minLength(10)]),
        price: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    });

    ngOnInit() {
        const user = this.authService.currentUserValue;
        if (user) {
            this.currentUserId.set(user.id);
            if (user.role?.toLowerCase() === 'client') {
                this.isClient.set(true);
            }
        }


        this.route.paramMap.subscribe(params => {
            const id = Number(params.get('id'));
            if (id) {
                this.loadPost(id);
            } else {
                this.error.set('رقم الإعلان غير صحيح');
                this.isLoading.set(false);
            }
        });
    }

    loadPost(id: number) {
        this.isLoading.set(true);
        this.clientService.getPostById(id).subscribe({
            next: (data) => {
                this.post.set(data);
                if (data.latitude && data.longitude) {
                    this.safeMapUrl.set(this.getMapUrl(data.latitude, data.longitude));
                }
                this.isLoading.set(false);
                this.fetchProposals(id);
            },

            error: (err) => {
                console.error('Error fetching post:', err);
                this.error.set('فشل تحميل تفاصيل الإعلان.');
                this.isLoading.set(false);
            }
        });
    }

    getMapUrl(lat: number, lng: number): SafeResourceUrl {
        const url = `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }

    getUrgencyColor(level: string): string {
        if (level?.includes('High') || level?.includes('مستعجل')) return 'text-red-600 bg-red-50';
        if (level?.includes('Medium') || level?.includes('هام')) return 'text-yellow-600 bg-yellow-50';
        return 'text-green-600 bg-green-50';
    }

    toggleProposalForm() {
        this.showProposalForm.update(v => !v);
    }

    onFileSelected(event: any) {
        if (event.target.files && event.target.files.length > 0) {
            this.proposalFiles = Array.from(event.target.files);
        }
    }

    fetchProposals(postId: number) {
        this.specialistService.getProposalsForPost(postId).subscribe({
            next: (data) => {
                this.proposals.set(data);
                this.hasAcceptedProposal.set(data.some(p => p.statusName === 'Choosed'));
            },
            error: (err) => {
                console.error('Error fetching proposals:', err);
            }
        });
    }


    acceptProposal(proposalId: number) {
        if (confirm('هل أنت متأكد من قبول هذا العرض؟')) {
            this.specialistService.acceptProposal(proposalId).subscribe({
                next: (response) => {
                    this.showAlert(response || 'تم قبول العرض بنجاح', 'success');
                    if (this.post()) {
                        this.fetchProposals(this.post()!.id);
                    }
                },
                error: (err) => {
                    console.error(err);
                    this.showAlert(err.error || 'حدث خطأ أثناء قبول العرض', 'error');
                }
            });

        }
    }

    submitProposal() {


        if (this.proposalForm.valid && this.post()) {
            const user = this.authService.currentUserValue;
            if (!user) {
                alert('يجب تسجيل الدخول أولاً');
                return;
            }

            const proposalData: ProposalAddDTO = {
                Description: this.proposalForm.get('description')?.value || '',
                Price: this.proposalForm.get('price')?.value || 0,
                PostId: this.post()!.id,
                Files: this.proposalFiles
            };

            this.specialistService.addProposal(proposalData).subscribe({
                next: (response) => {
                    this.showAlert(response?.toString() || 'تم إرسال العرض بنجاح', 'success');
                    this.showProposalForm.set(false);
                    this.proposalForm.reset();
                    this.proposalFiles = [];
                    if (this.post()) {
                        this.fetchProposals(this.post()!.id);
                    }
                },
                error: (err) => {
                    console.error(err);
                    const errorMessage = err.error || 'حدث خطأ أثناء إرسال العرض';
                    this.showAlert(errorMessage, 'error');
                }
            });

        }
    }

    openChat(workerId: string) {
        this.chatService.getOrCreateChat(workerId).subscribe({
            next: (chatId) => {
                this.router.navigate(['/chats', chatId]);
            },
            error: (err) => {
                console.error('Error opening chat:', err);
                this.showAlert('فشل في بدء المحادثة', 'error');
            }
        });
    }
}
