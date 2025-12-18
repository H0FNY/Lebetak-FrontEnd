import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';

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
  totalSteps = 4; // Updated from 3 to 4
  isSubmitting = false;

  constructor(private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.initForm();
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
          Validators.pattern(/^[A-Z][a-z]{7,15}$/)
        ]],
        Confirm_Password: ["", Validators.required],
        Phone_Number: ["", [Validators.required, Validators.pattern(/^[0-9]{11}$/)]], 

        // Step 2: Business Info
        Company_Name: ["", Validators.required],
        Commercial_Record: ["", Validators.required], 
        Business_Type: ["", Validators.required],
        
        // Step 3: Address Info
        City: ["", Validators.required],
        Region: ["", Validators.required],
        Street: ["", Validators.required],
        Building_Number: [""],
        LocationURL: [""]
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

  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      if (this.validateCurrentStep()) {
        this.currentStep++;
        window.scrollTo({ top: 0, behavior: "smooth" });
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
        fields = ["Company_Name", "Commercial_Record", "Business_Type"];
        break;
      case 3:
        fields = ["City", "Region", "Street"];
        break;
      case 4:
        return true;  // this to review step needs no field validation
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
    if (this.registerForm.valid) {
      this.isSubmitting = true;
      console.log('Owner Registration Data:', this.registerForm.value);
      setTimeout(() => {
        this.isSubmitting = false;
        // this.router.navigate(['/login']);
      }, 1500);
    } else {
      this.registerForm.markAllAsTouched();
    }
  }
}