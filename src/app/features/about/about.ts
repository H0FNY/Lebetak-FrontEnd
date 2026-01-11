import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
    selector: 'app-about',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './about.html',
    styleUrls: ['./about.scss']
})
export class AboutComponent {
    private fb = inject(FormBuilder);

    contactForm: FormGroup;
    isSubmitting = signal(false);
    showSuccess = signal(false);

    stats = signal([
        { label: 'عميل سعيد', value: '+١٠٠٠', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { label: 'فني متخصص', value: '+٥٠٠', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
        { label: 'خدمة منجزة', value: '+٥٠٠٠', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    ]);

    features = signal([
        { title: 'جودة مضمونة', description: 'نحن نضمن لك الحصول على أفضل الفنيين لضمان جودة العمل.', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
        { title: 'دعم فني ٢٤/٧', description: 'فريق دعم لبيتك متاح دائماً لمساعدتك في أي وقت.', icon: 'M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z' },
        { title: 'أسعار تنافسية', description: 'نقدم لك أفضل الخدمات بأسعار تنافسية وواضحة.', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    ]);

    constructor() {
        this.contactForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]],
            subject: ['', [Validators.required]],
            message: ['', [Validators.required, Validators.minLength(10)]]
        });
    }

    onSubmit() {
        if (this.contactForm.valid) {
            this.isSubmitting.set(true);

            // Simulate API call
            setTimeout(() => {
                console.log('Form Submitted:', this.contactForm.value);
                this.isSubmitting.set(false);
                this.showSuccess.set(true);
                this.contactForm.reset();

                // Hide success message after 5 seconds
                setTimeout(() => this.showSuccess.set(false), 5000);
            }, 1500);
        } else {
            Object.keys(this.contactForm.controls).forEach(key => {
                this.contactForm.get(key)?.markAsTouched();
            });
        }
    }
}
