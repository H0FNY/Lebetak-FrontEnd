import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientService } from '../../../core/services/client.service';
import { AuthService } from '../../../core/services/auth.service';
import { Category, Urgency } from '../../../core/models/client.models';
import { LocationService } from '../../../core/services/location-service';




@Component({
    selector: 'app-create-post',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './create-post.html',
    styleUrls: ['./create-post.css']
})
export class CreatePostComponent implements OnInit {
    @Output() close = new EventEmitter<void>();

    private clientService = inject(ClientService);
    private authService = inject(AuthService);
    private fb = inject(FormBuilder);
    private locationService = inject(LocationService);

    postForm: FormGroup;
    categories = signal<Category[]>([]);
    urgencyLevels = signal<Urgency[]>([]);
    selectedImages: File[] = [];
    imagePreviews: string[] = [];
    isLoading = signal<boolean>(false);
    errorMessage = signal<string | null>(null);
    successMessage = signal<string | null>(null);

    constructor() {
        this.postForm = this.fb.group({
            Title: ['', [Validators.required, Validators.minLength(5)]],
            Description: ['', [Validators.required, Validators.minLength(20)]],
            Location: [''], // Optional
            CategoryId: ['', Validators.required],
            UrgencyId: ['', Validators.required],
            BudgetFrom: [null, [Validators.required, Validators.min(0)]],
            BudgetTo: [null, [Validators.required, Validators.min(0)]],
            // Hidden/Auto filled
            Latitude: [30.0444], // Default Cairo
            Longitude: [31.2357], // Default Cairo
        });
    }

    ngOnInit() {
        this.loadDropdowns();
    }

    loadDropdowns() {
        this.clientService.getCategories().subscribe({
            next: (data) => this.categories.set(data),
            error: (err) => console.error('Failed to load categories', err)
        });

        this.clientService.getUrgencyLevels().subscribe({
            next: (data) => this.urgencyLevels.set(data),
            error: (err) => console.error('Failed to load urgency levels', err)
        });
    }

    onFileSelected(event: any) {
        if (event.target.files && event.target.files.length > 0) {
            const files: FileList = event.target.files;
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                this.selectedImages.push(file);

                // Create preview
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

    async onSubmit() {
        if (this.postForm.invalid) {
            this.postForm.markAllAsTouched();
            return;
        }

        // Check if user is logged in
        if (!this.authService.isAuthenticated()) {
            this.errorMessage.set('يجب تسجيل الدخول أولاً لنشر إعلان');
            return;
        }

        this.isLoading.set(true);
        this.errorMessage.set(null);
        this.successMessage.set(null);

        try {
            const loc = await this.locationService.getLocation();
            console.log('Location fetched:', loc);
            this.postForm.patchValue({
                Latitude: loc.lat,
                Longitude: loc.lng
            });
        } catch (err) {
            console.error('Could not fetch location, using defaults:', err);

        }

        const formData = new FormData();
        const formValue = this.postForm.value;

        Object.keys(formValue).forEach(key => {
            if (formValue[key] !== null && formValue[key] !== undefined) {
                formData.append(key, formValue[key].toString());
            }
        });

        this.selectedImages.forEach(file => {
            formData.append('Images', file);
        });

        this.clientService.addPost(formData).subscribe({
            next: (res) => {
                console.log('Post created successfully:', res);
                this.isLoading.set(false);
                this.successMessage.set('تم نشر الإعلان بنجاح!');
                setTimeout(() => {
                    this.close.emit();
                    this.router.navigate(['/my-posts']);
                }, 2000);
            },
            error: (err) => {
                console.error('Error creating post:', err);
                this.isLoading.set(false);
                const backendMsg = err.error?.message || err.error?.title || 'حدث خطأ غير متوقع. يرجى التأكد من البيانات والمحاولة مرة أخرى.';
                this.errorMessage.set(backendMsg);
            }
        });
    }




    private router = inject(Router);

    onClose() {
        this.close.emit();
    }
}
