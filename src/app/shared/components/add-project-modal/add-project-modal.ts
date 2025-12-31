import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyService } from '../../../core/services/company.service';
import { SpecialistService } from '../../../core/services/specialist.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-add-project-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './add-project-modal.html'
})
export class AddProjectModalComponent {
    @Input() isOpen = false;
    @Output() close = new EventEmitter<void>();
    @Output() projectAdded = new EventEmitter<void>();

    private contextRole: 'Owner' | 'Worker' | null = null;
    @Input() set role(val: string) {
        if (val === 'Owner' || val === 'Worker') {
            this.contextRole = val;
        }
    }

    private fb = inject(FormBuilder);
    private companyService = inject(CompanyService);
    private specialistService = inject(SpecialistService);
    private authService = inject(AuthService);

    projectForm: FormGroup;
    selectedFiles: File[] = [];
    isSubmitting = signal(false);
    errorMessage = signal<string | null>(null);

    constructor() {
        this.projectForm = this.fb.group({
            title: ['', [Validators.required, Validators.minLength(3)]],
            description: ['', [Validators.required, Validators.minLength(10)]]
        });
    }

    onFileSelected(event: any) {
        if (event.target.files && event.target.files.length > 0) {
            this.selectedFiles = Array.from(event.target.files);
        }
    }

    onSubmit() {
        if (this.projectForm.invalid) {
            this.projectForm.markAllAsTouched();
            return;
        }

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        const formValue = this.projectForm.value;
        const projectData = {
            titleOfProject: formValue.title,
            descriptionOfProject: formValue.description,
            files: this.selectedFiles
        };

        let request;
        // Determine which service to use
        // If contextRole is not explicitly set, try to infer from auth user
        const userRole = this.contextRole || this.authService.currentUserValue?.role;

        if (userRole === 'Owner') {
            request = this.companyService.addProject(projectData);
        } else if (userRole === 'Worker') {
            request = this.specialistService.addProject(projectData);
        } else {
            this.errorMessage.set('Role not supported for adding projects.');
            this.isSubmitting.set(false);
            return;
        }

        request.subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.projectAdded.emit();
                this.closeModal();
                this.projectForm.reset();
                this.selectedFiles = [];
            },
            error: (err) => {
                console.error('Failed to add project', err);
                this.errorMessage.set('فشل إضافة المشروع. يرجى المحاولة مرة أخرى.');
                this.isSubmitting.set(false);
            }
        });
    }

    closeModal() {
        this.close.emit();
    }
}
