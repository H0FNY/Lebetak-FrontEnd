import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../../core/services/auth.service';
import { WorkerRegisterDTO } from '../../../../../core/models/auth.models';
import { CategoryService } from '../../../../../core/services/category.service';
import { CategoryViewDTO } from '../../../../../core/models/category.models';

@Component({
  selector: 'app-worker-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './worker-register.html',
  styleUrls: ['./worker-register.scss']
})
export class WorkerRegisterComponent implements OnInit {
  registerForm!: FormGroup;
  currentStep = 1;
  totalSteps = 6; // Account, Personal, Professional, Address, Verification, Review
  isSubmitting = false;
  submitted = false;
  isLocating = false;
  showSuccessPopup = signal<boolean>(false);

  // ... (rest of properties)

  // ...



  // File storage
  profileImageFile: File | null = null;
  frontIdFile: File | null = null;
  backIdFile: File | null = null;

  // Categories from API
  categories: CategoryViewDTO[] = [];

  private categoryService = inject(CategoryService);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data;
        console.log('Categories loaded:', this.categories);
      },
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  initForm(): void {
    this.registerForm = this.fb.group({
      // Step 1: Account Info
      User_Name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      Confirm_Password: ['', Validators.required],
      Phone_Number: ["", [Validators.required, Validators.pattern(/^[0-9]{11}$/)]],

      Role: ['Worker'], // Hidden fixed value

      // Step 2: Personal Info

      First_Name: ['', Validators.required],
      Last_Name: ['', Validators.required],

      // Step 3: Service Description & Skills

      Description: ['', Validators.required],
      CategoryId: ['', Validators.required],
      HourlyPrice: ['', [Validators.required, Validators.min(1)]],
      ExperienceYears: ['', [Validators.required, Validators.min(0)]],
      WorkerSkills: this.fb.array([
        this.fb.control(''),
        this.fb.control(''),
        this.fb.control('')
      ]),
      // Step 4: Address
      City: ['', Validators.required],
      Region: ['', Validators.required],
      Street: ['', Validators.required],
      ApartmentNumber: [''],
      LocationURL: [''],
      latitude: ['0'], // Default
      longitude: ['0'], // Default
      // Step 5: Verification (File inputs handled separately but tracked here for validation if needed)
      // We will manually validate file presence in the nextStep() logic
    }, { validators: this.passwordMatchValidator });
  }
  // Getter for easy access to form fields
  get f() { return this.registerForm.controls; }

  // Getter for WorkerSkills FormArray
  get workerSkills(): FormArray {
    return this.registerForm.get('WorkerSkills') as FormArray;
  }
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('Confirm_Password');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }
  // File Upload Handlers
  onProfileImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.profileImageFile = file;
    }
  }
  onFrontIdSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.frontIdFile = file;
    }
  }
  onBackIdSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.backIdFile = file;
    }
  }

  getLocation() {
    if (this.isLocating) return;
    this.isLocating = true;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;

          this.registerForm.patchValue({
            latitude: lat.toString(),
            longitude: lng.toString(),
            LocationURL: mapUrl
          });
          this.isLocating = false;
        },
        (error) => {
          console.error('Error getting location', error);
          this.isLocating = false;
          let msg = 'Failed to get location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              msg = 'User denied the request for Geolocation.';
              break;
            case error.POSITION_UNAVAILABLE:
              msg = 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              msg = 'The request to get user location timed out.';
              break;
          }
          alert(msg);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
      this.isLocating = false;
    }
  }
  nextStep() {
    this.submitted = true;

    if (this.currentStep === 1) {
      const step1Controls = ['User_Name', 'email', 'password', 'Confirm_Password', 'Phone_Number'];
      const isStep1Valid = step1Controls.every(key => this.registerForm.get(key)?.valid);

      if (!isStep1Valid || this.registerForm.errors?.['passwordMismatch']) {
        // Touch all fields to show errors
        step1Controls.forEach(key => this.registerForm.get(key)?.markAsTouched());
        return;
      }
    } else if (this.currentStep === 2) {
      const step2Controls = ['First_Name', 'Last_Name'];
      const isStep2Valid = step2Controls.every(key => this.registerForm.get(key)?.valid);
      if (!isStep2Valid) {
        step2Controls.forEach(key => this.registerForm.get(key)?.markAsTouched());
        return;
      }
    } else if (this.currentStep === 3) {
      const step3Controls = ['Description', 'CategoryId', 'HourlyPrice', 'ExperienceYears'];
      const isStep3Valid = step3Controls.every(key => this.registerForm.get(key)?.valid);
      if (!isStep3Valid) {
        step3Controls.forEach(key => this.registerForm.get(key)?.markAsTouched());
        return;
      }
    } else if (this.currentStep === 4) {
      // Address validation
      const step4Controls = ['City', 'Region', 'Street'];
      const isStep4Valid = step4Controls.every(key => this.registerForm.get(key)?.valid);
      if (!isStep4Valid) {
        step4Controls.forEach(key => this.registerForm.get(key)?.markAsTouched());
        return;
      }
    } else if (this.currentStep === 5) {
      // Verification validation - check files
      if (!this.frontIdFile || !this.backIdFile) {
        alert('يرجى رفع صور البطاقة الشخصية (الأمام والخلف) للمتابعة.');
        return;
      }
    }
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      window.scrollTo(0, 0);
      this.submitted = false;
    }
  }
  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo(0, 0);
    }
  }
  onSubmit() {
    this.submitted = true;
    if (this.registerForm.invalid) {
      // Mark all as touched to show errors
      Object.keys(this.f).forEach(key => {
        this.f[key].markAsTouched();
      });
      return;
    }

    if (!this.frontIdFile || !this.backIdFile) {
      return;
    }

    this.isSubmitting = true;
    const formValue = this.registerForm.value;
    const skills = this.workerSkills.value.filter((s: string) => s && s.trim().length > 0);

    const workerData: WorkerRegisterDTO = {
      ...formValue,
      WorkerSkills: skills,
      profileImage: this.profileImageFile,
      SSN_FrontImageURL: this.frontIdFile!,
      SSN_BackImageURL: this.backIdFile!,
      LocationURL: formValue.LocationURL || '',
      Role: 'Worker'
    };

    console.log('Submitting Worker Registration', workerData);

    this.authService.registerWorker(workerData).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.showSuccessPopup.set(true);
        console.log('Worker registration success', res);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Worker registration failed', err);
        alert('Worker registration failed. Please try again.');
      }
    });
  }
  // Helper to get category name by ID
  getCategoryName(id: string): string {
    const cat = this.categories.find(c => c.id.toString() === id.toString());
    return cat ? cat.name : '-';
  }
}
