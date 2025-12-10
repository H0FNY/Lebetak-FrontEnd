import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-login',
  standalone: true,             // i needed to make it stanalone because i want it to opts outof the NgModule system.
    imports: [CommonModule, ReactiveFormsModule], 
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  loading = true;

  constructor(
    //used fromBuilder over formcontrol to make my code less verpose and cleaner syntax
    private fb: FormBuilder,
    private router: Router,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loading=true;  
    this.initForm();
    this.simulateLoading();
  }

/// client side vaildation  

  initForm(): void {
   this.loginForm = this.fb.group({
  email: ['', [
    Validators.required,
     Validators.email 
    ]],
  password: ['', [
      Validators.required,
      Validators.minLength(7),
      Validators.maxLength(15),  
      Validators.pattern(/^[A-Z][a-z]{7,15}$/)]]
});
  }

  // I made this so the loading spinner takes 500ms to open the page

  simulateLoading(): void {
    setTimeout(() => {
      this.loading = false;
      this.cd.detectChanges();
    }, 500);
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      //  login logic 
      console.log('Form submitted:', this.loginForm.value);
      this.router.navigate(['/']);
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
    }
  }

  navigateToForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }

  navigateToRegister(): void {
    this.router.navigate(['../../auth pages/signup/signup.html']);
  }
}