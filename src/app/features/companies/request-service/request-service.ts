import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientService } from '../../../core/services/client.service';
import { ServiceQuestion, ServiceAnswerDTO } from '../../../core/models/service.models';

@Component({
    selector: 'app-request-service',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './request-service.html',
    styleUrls: ['./request-service.css']
})
export class RequestServiceComponent implements OnInit {
    @Input() companyId!: number;
    @Input() categoryId!: number;
    @Input() companyName!: string;
    @Output() close = new EventEmitter<void>();

    private clientService = inject(ClientService);
    private fb = inject(FormBuilder);
    private router = inject(Router);

    serviceForm!: FormGroup;
    questions = signal<ServiceQuestion[]>([]);
    selectedImages: File[] = [];
    imagePreviews: string[] = [];
    isLoading = signal<boolean>(false);
    isLoadingQuestions = signal<boolean>(true);
    errorMessage = signal<string | null>(null);
    successMessage = signal<string | null>(null);

    ngOnInit() {
        this.initForm();
        this.loadQuestions();
    }

    initForm() {
        this.serviceForm = this.fb.group({
            description: ['', [Validators.required, Validators.minLength(20)]],
            preferredTime: ['', Validators.required]
        });
    }

    loadQuestions() {
        this.isLoadingQuestions.set(true);
        this.clientService.getQuestionsForCategory(this.categoryId).subscribe({
            next: (data) => {
                this.questions.set(data);
                // Add form controls for each question
                data.forEach(question => {
                    this.serviceForm.addControl(`question_${question.id}`, this.fb.control('', Validators.required));
                });
                this.isLoadingQuestions.set(false);
            },
            error: (err) => {
                console.error('Error loading questions:', err);
                this.errorMessage.set('فشل تحميل الأسئلة. يرجى المحاولة مرة أخرى.');
                this.isLoadingQuestions.set(false);
            }
        });
    }

    onFileSelected(event: any) {
        if (event.target.files && event.target.files.length > 0) {
            const files: FileList = event.target.files;
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                this.selectedImages.push(file);

                const reader = new FileReader();
                reader.onload = (e: any) => {
                    this.imagePreviews.push(e.target.result);
                };
                reader.readAsDataURL(file);
            }
        }
    }

    removeImage(index: number) {
        this.selectedImages.splice(index, 1);
        this.imagePreviews.splice(index, 1);
    }

    onSubmit() {
        if (this.serviceForm.invalid) {
            this.serviceForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        this.errorMessage.set(null);
        this.successMessage.set(null);

        // Build answers array
        const answers: ServiceAnswerDTO[] = this.questions().map(question => ({
            questionId: question.id,
            optionId: parseInt(this.serviceForm.get(`question_${question.id}`)?.value)
        }));

        const serviceData = {
            description: this.serviceForm.get('description')?.value,
            preferredTime: new Date(this.serviceForm.get('preferredTime')?.value).toISOString(),
            companyId: this.companyId,
            answers: answers,
            images: this.selectedImages
        };

        this.clientService.addService(serviceData).subscribe({
            next: (res) => {
                console.log('Service request created successfully:', res);
                this.isLoading.set(false);
                this.successMessage.set('تم إرسال طلب الخدمة بنجاح!');
                setTimeout(() => {
                    this.close.emit();
                    this.router.navigate(['/my-services']);
                }, 2000);
            },
            error: (err) => {
                console.error('Error creating service request:', err);
                this.isLoading.set(false);
                const backendMsg = err.error?.message || err.error?.title || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                this.errorMessage.set(backendMsg);
            }
        });
    }

    onClose() {
        this.close.emit();
    }
}
