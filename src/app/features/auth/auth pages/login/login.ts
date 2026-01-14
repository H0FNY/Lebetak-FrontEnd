import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { LoginRequest } from '../../../../core/models/auth.models';


@Component({
  selector: 'app-login',
  standalone: true,             // i needed to make it stanalone because i want it to opts outof the NgModule system.
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  loading = true;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    //used fromBuilder over formcontrol to make my code less verpose and cleaner syntax
    private fb: FormBuilder,
    private router: Router,
    private cd: ChangeDetectorRef,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loading = true;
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
        Validators.minLength(7)
      ]],
      rememberMe: [false]  // Added remember me checkbox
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
      this.isSubmitting = true;
      this.errorMessage = '';

      // Prepare login request according to API structure
      const loginRequest: LoginRequest = {
        text: this.loginForm.value.email,  // API expects 'text' field for email/username
        password: this.loginForm.value.password,
        rememberMe: this.loginForm.value.rememberMe || false
      };

      // Call the AuthService login method
      this.authService.login(loginRequest).subscribe({
        next: (response) => {
          console.log('Login successful:', response);
          this.isSubmitting = false;

          // Navigate based on role
          if (response.role === 'Admin') {
            this.router.navigate(['/admin']);
          } else if (response.role === 'Owner') {
            this.router.navigate(['/my-services']);
          } else if (response.role === 'Worker') {
            this.router.navigate(['/worker/profile']);
          } else {
            this.router.navigate(['/']);
          }
        },
        error: (error) => {
          console.error('Login failed:', error);
          this.isSubmitting = false;

          // Handle different error scenarios
          if (error.status === 401) {
            this.errorMessage = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
          } else if (error.status === 404) {
            this.errorMessage = typeof error.error === 'string' ? error.error : (error.error?.message || 'البريد الإلكتروني غير موجود أو غير مؤكد');
          } else if (error.status === 0) {
            this.errorMessage = 'فشل الاتصال بالخادم. تأكد من اتصالك بالإنترنت';
          } else {
            this.errorMessage = error.error?.message || error.error || 'حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى';
          }

          this.cd.detectChanges();
        }
      });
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
    this.router.navigate(['/auth/signup']);
  }
}