import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../../core/services/auth.service';
import { OwnerRegisterDTO } from '../../../../../core/models/auth.models';
import { CategoryService } from '../../../../../core/services/category.service';
import { CategoryViewDTO } from '../../../../../core/models/category.models';

@Component({
  selector: 'app-owner-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './owner-register.html',
  styleUrls: ['./owner-register.scss']
})
export class OwnerRegisterComponent implements OnInit {
  registerForm!: FormGroup;
  currentStep = 1;
  totalSteps = 6; // Account, Personal, Business, Address, Files, Review
  isSubmitting = false;
  isLocating = false;
  showSuccessPopup = signal<boolean>(false);

  // File storage
  profileImage: File | null = null;
  ssnFront: File | null = null;
  ssnBack: File | null = null;
  companyLogo: File | null = null;
  companyBanner: File | null = null;

  categories: CategoryViewDTO[] = [];

  private authService = inject(AuthService);
  private categoryService = inject(CategoryService);

  constructor(private fb: FormBuilder, private router: Router) { }

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  // Helper to get category name by ID
  getCategoryName(id: string): string {
    const cat = this.categories.find(c => c.id.toString() === id.toString());
    return cat ? cat.name : '-';
  }

  get f() {
    return this.registerForm.controls;
  }

  initForm(): void {
    this.registerForm = this.fb.group(
      {
        // Step 1: Account Info
        User_Name: ["", [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern(/^[a-zA-Z0-9_]+$/)
        ]],
        email: ["", [Validators.required, Validators.email]],
        password: ["", [
          Validators.required,
          Validators.minLength(6),
        ]],
        Confirm_Password: ["", Validators.required],
        Phone_Number: ["", [Validators.required, Validators.pattern(/^[0-9]{11}$/)]],

        Role: ["Owner"],

        // Step 2: Personal Info
        First_Name: ["", Validators.required],
        Last_Name: ["", Validators.required],

        // Step 3: Business Info
        CompaneyName: ["", Validators.required],
        CategoryId: ["", Validators.required],
        Descreption: ["", Validators.required],

        // Step 4: Address Info
        City: ["", Validators.required],
        Region: ["", Validators.required],
        Street: ["", Validators.required],
        ApartmentNumber: [""],
        LocationURL: [""],
        latitude: ["0"],
        longitude: ["0"],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('Confirm_Password');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value
      ? null
      : { passwordMismatch: true };
  }

  onFileSelect(event: any, type: 'profile' | 'ssnFront' | 'ssnBack' | 'logo' | 'banner') {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      if (type === 'profile') this.profileImage = file;
      if (type === 'ssnFront') this.ssnFront = file;
      if (type === 'ssnBack') this.ssnBack = file;
      if (type === 'logo') this.companyLogo = file;
      if (type === 'banner') this.companyBanner = file;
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

  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      if (this.validateCurrentStep()) {
        this.currentStep++;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        this.registerForm.markAllAsTouched();
      }
    }
  }

  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  //that checks if you are allowed to move to the next page of the registration form. 
  // It ensures you haven't left any required fields empty
  validateCurrentStep(): boolean {
    let fields: string[] = [];

    switch (this.currentStep) {
      case 1:
        fields = ["User_Name", "email", "password", "Confirm_Password", "Phone_Number"];
        break;
      case 2:
        fields = ["First_Name", "Last_Name"];
        break;
      case 3:
        fields = ["CompaneyName", "CategoryId", "Descreption"];
        break;
      case 4:
        fields = ["City", "Region", "Street"];
        break;
      case 5:
        // Validate files
        if (!this.ssnFront || !this.ssnBack) {
          alert('يرجى رفع صور البطاقة الشخصية (أمام وخلف).');
          return false;
        }
        return true;
    }

    // to find out which fields are invalid
    let valid = true;
    for (const field of fields) {
      const control = this.registerForm.get(field);
      if (control && control.invalid) {
        control.markAsTouched();
        valid = false;
      }
    }
    return valid;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    if (!this.ssnFront || !this.ssnBack) {
      return;
    }

    this.isSubmitting = true;
    const formValue = this.registerForm.value;

    const ownerData: OwnerRegisterDTO = {
      ...formValue,
      profileImage: this.profileImage,
      SSN_FrontImageURL: this.ssnFront,
      SSN_BackImageURL: this.ssnBack,
      LogoImageUrl: this.companyLogo,
      PannerUrl: this.companyBanner,
      LocationURL: formValue.LocationURL || '',
      Role: 'Owner'
    };

    console.log('Owner Registration Data:', ownerData);

    this.authService.registerOwner(ownerData).subscribe({
      next: (res) => {
        console.log('Owner registration success', res);
        this.isSubmitting = false;
        this.showSuccessPopup.set(true);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        console.error('Owner registration failed', err);
        this.isSubmitting = false;
        alert('Owner registration failed. Please try again.');
      }
    });
  }
}
