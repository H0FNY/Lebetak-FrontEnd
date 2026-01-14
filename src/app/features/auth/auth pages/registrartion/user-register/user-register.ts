import { Component, OnInit, inject, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from "@angular/forms";
import { AuthService } from "../../../../../core/services/auth.service";
import { ClientRegisterDTO } from "../../../../../core/models/auth.models";
import { Router } from "@angular/router";

@Component({
  selector: "app-user-register",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./user-register.html",
  styleUrls: ["./user-register.scss"],
})
export class UserRegisterComponent implements OnInit {
  registerForm!: FormGroup;
  currentStep = 1;
  totalSteps = 5;
  isSubmitted = false;
  isSubmitting = false;
  isLocating = false;
  showSuccessPopup = signal<boolean>(false);

  // File storage
  profileImage: File | null = null;
  ssnFront: File | null = null;
  ssnBack: File | null = null;

  private authService = inject(AuthService);
  private router = inject(Router);

  constructor(private fb: FormBuilder) { }
  ngOnInit(): void {
    this.initForm();
  }
  // Initialize the reactive form
  initForm(): void {
    this.registerForm = this.fb.group(
      {
        // Step 1 Account Info
        User_Name: ["", [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern(/^[a-zA-Z0-9_]+$/)   // this pattern so the user can write only letters, numbers, and underscore
        ]],
        email: ["", [Validators.required, Validators.email]],
        password: ["", [Validators.required, Validators.minLength(6)]],
        Confirm_Password: ["", Validators.required],
        Phone_Number: ["", [Validators.required, Validators.pattern(/^[0-9]{11}$/)]],
        Role: ["Client"], // Default to Client as this is User Register

        // Step 2 Personal Info
        First_Name: ["", Validators.required],
        Last_Name: ["", Validators.required],

        // Step 3 Address Info
        City: ["", Validators.required],
        Region: ["", Validators.required],
        Street: ["", Validators.required],
        ApartmentNumber: [""],
        LocationURL: [""],
        latitude: ["0"], // Default or fetch from map
        longitude: ["0"], // Default or fetch from map
      },
      { validators: this.passwordMatchValidator }
    );
  }
  // Custom validator for password matching
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get("password");
    const confirmPassword = control.get("Confirm_Password");
    if (!password || !confirmPassword) {
      return null;
    }
    return password.value === confirmPassword.value
      ? null
      : { passwordMismatch: true };
  }
  // getter for easy access to not write this.registerForm.controls every time
  get f() {
    return this.registerForm.controls;
  }

  onFileSelect(event: any, type: 'profile' | 'ssnFront' | 'ssnBack') {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      if (type === 'profile') this.profileImage = file;
      if (type === 'ssnFront') this.ssnFront = file;
      if (type === 'ssnBack') this.ssnBack = file;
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
          // Optional: Show success message via alert or toast
          // alert('Location retrieved successfully');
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

  // navigation Logic for next step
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
  // navigation Logic for previous step
  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  // validation check for specific steps
  validateCurrentStep(): boolean {
    // collect fields for the current step
    let fields: string[] = [];
    switch (this.currentStep) {
      case 1:
        fields = [
          "User_Name",
          "email",
          "password",
          "Confirm_Password",
          "Phone_Number",
        ];
        break;
      case 2:
        fields = ["First_Name", "Last_Name"];
        break;
      case 3:
        fields = ["City", "Region"];
        break;
      case 4:
        // Validate files are selected
        if (!this.ssnFront || !this.ssnBack) {
          alert('يرجى رفع صور البطاقة الشخصية (أمام وخلف).'); // Or use a proper toast
          return false;
        }
        return true;
      case 5:
        return true;
    }
    // this  checks specifically the fields on the screen right now. If any are wrong, it lights them up and prevents the user from moving to the next step.
    let valid = true;
    for (const field of fields) {
      const control = this.registerForm.get(field);
      if (control && control.invalid) {
        control.markAsTouched();
        valid = false;
      }
    }
    // Special check for password match on Step 1
    if (
      this.currentStep === 1 &&
      this.registerForm.errors?.["passwordMismatch"]
    ) {
      // Mark confirm password as touched to show error
      this.registerForm.get("Confirm_Password")?.setErrors({ mismatch: true });
      this.registerForm.get("Confirm_Password")?.markAsTouched();
      valid = false;
    }
    return valid;
  }
  onSubmit(): void {
    console.log(this.registerForm.value);
    this.isSubmitted = true;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    if (!this.ssnFront || !this.ssnBack) {
      return; // Validation handled in step check, but safe guard
    }

    const formData = this.registerForm.value;
    const clientData: ClientRegisterDTO = {
      ...formData,
      profileImage: this.profileImage,
      SSN_FrontImageURL: this.ssnFront,
      SSN_BackImageURL: this.ssnBack,
      LocationURL: formData.LocationURL || '', // Default empty string if undefined,
      Role: 'Client'
    };

    this.isSubmitting = true;
    console.log("Submitting Client Registration", clientData);

    this.authService.registerClient(clientData).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.showSuccessPopup.set(true);
        console.log('Registration success', res);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Registration failed', err);
        // Handle error display
      }
    });
  }
}
