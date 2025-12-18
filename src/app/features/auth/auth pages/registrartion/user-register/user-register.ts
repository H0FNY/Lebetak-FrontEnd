import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from "@angular/forms";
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
  totalSteps = 4;
  isSubmitted = false;
  constructor(private fb: FormBuilder) {}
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
        password: ["", [Validators.required, Validators.minLength(6), 
          Validators.pattern(/^[A-Z][a-z]{7,15}$/)]],
        Confirm_Password: ["", Validators.required],
        Phone_Number: ["", [Validators.required, Validators.pattern(/^[0-9]{11}$/)]], 
        Role: ["Customer"],

        // Step 2 Personal Info

        First_Name: ["", Validators.required],
        Last_Name: ["", Validators.required],
        
        // Step 3 Address Info

        City: ["", Validators.required],
        Region: ["", Validators.required],
        Street: ["" , Validators.required],
        ApartmentNumber: [""],
        LocationURL: [""],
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
        return true; // Review step, no validation needed usually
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
    this.isSubmitted = true;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      // If there is a global form error (like password mismatch) or hidden invalid fields
      return;
    }
    console.log("Form Submitted", this.registerForm.value);
    // TODO: Call your service here
    // this.authService.register(this.registerForm.value).subscribe(...)
  }
}