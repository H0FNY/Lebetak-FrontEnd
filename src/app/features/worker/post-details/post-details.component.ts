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
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';



@Component({
    selector: 'app-post-details',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule, ConfirmDialogModule],
    templateUrl: './post-details.component.html',
    styleUrls: ['./post-details.component.css'],
    providers: [ConfirmationService]
})
export class PostDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private clientService = inject(ClientService);
    private sanitizer = inject(DomSanitizer);
    private authService = inject(AuthService);
    private specialistService = inject(SpecialistService);
    private chatService = inject(ChatService);
    private router = inject(Router);
    private confirmationService = inject(ConfirmationService);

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

    // Review Signals
    showReviewForm = signal<boolean>(false);
    reviewForm = new FormGroup({
        rating: new FormControl<number>(5, [Validators.required, Validators.min(1), Validators.max(5)]),
        text: new FormControl<string>('', [Validators.required, Validators.minLength(5)])
    });

    proposalReview = signal<any>(null);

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

    loadPost(id: number, showLoading: boolean = true) {
        if (showLoading) this.isLoading.set(true);
        this.clientService.getPostById(id).subscribe({
            next: (data) => {
                this.post.set(data);
                if (data.latitude && data.longitude) {
                    this.safeMapUrl.set(this.getMapUrl(data.latitude, data.longitude));
                }
                if (showLoading) this.isLoading.set(false);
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
                const accepted = data.find(p => p.statusName === 'Choosed');
                this.hasAcceptedProposal.set(!!accepted);

                if (accepted) {
                    this.fetchProposalReview(accepted.id);
                }
            },
            error: (err) => {
                console.error('Error fetching proposals:', err);
            }
        });
    }

    fetchProposalReview(proposalId: number) {
        this.specialistService.getProposalReview(proposalId).subscribe({
            next: (review) => {
                this.proposalReview.set(review);
            },
            error: (err) => {
                console.error('Error fetching review:', err);
            }
        });
    }


    acceptProposal(proposalId: number) {
        this.confirmationService.confirm({
            message: 'هل أنت متأكد من قبول هذا العرض؟ سيتم بدء المشروع فوراً.',
            header: 'تأكيد قبول العرض',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'نعم، قبول',
            rejectLabel: 'إلغاء',
            acceptButtonStyleClass: 'bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-xl border-none shadow-lg shadow-blue-600/20 transition-all ml-2',
            rejectButtonStyleClass: 'bg-red-50 text-red-600 hover:bg-red-100 font-bold py-2 px-6 rounded-xl transition-all',
            accept: () => {
                this.specialistService.acceptProposal(proposalId).subscribe({
                    next: (response) => {
                        this.showAlert(response || 'تم قبول العرض بنجاح', 'success');
                        if (this.post()) {
                            this.loadPost(this.post()!.id, false);
                        }
                    },
                    error: (err) => {
                        console.error(err);
                        this.showAlert(err.error || 'حدث خطأ أثناء قبول العرض', 'error');
                    }
                });
            }
        });
    }

    submitProposal() {
        if (this.proposalForm.valid && this.post()) {
            const user = this.authService.currentUserValue;
            if (!user) {
                this.showAlert('يجب تسجيل الدخول أولاً', 'error');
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

    finishPost() {
        const post = this.post();
        if (!post) return;

        this.confirmationService.confirm({
            message: 'هل أنت متأكد من إنهاء هذا الإعلان؟ تأكد من استلامك للمشروع كاملاً.',
            header: 'تأكيد استلام المشروع',
            icon: 'pi pi-check-circle',
            acceptLabel: 'نعم، تم الاستلام',
            rejectLabel: 'إلغاء',
            acceptButtonStyleClass: 'bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-xl border-none shadow-lg shadow-blue-600/20 transition-all ml-2',
            rejectButtonStyleClass: 'bg-red-50 text-red-600 hover:bg-red-100 font-bold py-2 px-6 rounded-xl transition-all',
            accept: () => {
                this.clientService.finishPost(post.id).subscribe({
                    next: (response) => {
                        this.showAlert('تم إنهاء الإعلان بنجاح', 'success');
                        this.loadPost(post.id, false);
                    },
                    error: (err) => {
                        console.error(err);
                        this.showAlert('خطأ في إنهاء الإعلان. تأكد من وجود اتفاق مقبول.', 'error');
                    }
                });
            }
        });
    }

    submitReview() {
        if (this.reviewForm.valid) {
            const acceptedProposal = this.proposals().find(p => p.statusName === 'Choosed');
            if (!acceptedProposal) {
                this.showAlert('لا يوجد اتفاق مقبول لتقييمه', 'error');
                return;
            }

            const rating = {
                value: this.reviewForm.get('rating')?.value || 5,
                text: this.reviewForm.get('text')?.value || '',
                proposalId: acceptedProposal.id
            };

            this.clientService.makeReview(rating).subscribe({
                next: (response) => {
                    this.showAlert('تم إرسال التقييم بنجاح', 'success');
                    this.showReviewForm.set(false);
                    this.reviewForm.reset();
                    // Refresh to show the new review immediately
                    if (acceptedProposal) {
                        this.fetchProposalReview(acceptedProposal.id);
                    }
                },
                error: (err) => {
                    console.error(err);
                    this.showAlert(err.error || 'حدث خطأ أثناء إرسال التقييم', 'error');
                }
            });
        }
    }

    async openChat(workerId: string) {
        try {
            const chatId = await this.chatService.getOrCreateChat(workerId);
            this.router.navigate(['/chats', chatId]);
        } catch (err) {
            console.error('Error opening chat:', err);
            this.showAlert('فشل في بدء المحادثة', 'error');
        }
    }
}
