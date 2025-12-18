import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-worker-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './worker-register.html',
  styleUrls: []
})
export class WorkerRegisterComponent {
  registerForm: FormGroup;
  currentStep = 1;
  totalSteps = 6;
  submitted = false;
  
  // File storage
  profileImageFile: File | null = null;
  frontIdFile: File | null = null;
  backIdFile: File | null = null;
  categories = [
    { id: '1', name: 'كهربائي' },
    { id: '2', name: 'سباك' },
    { id: '3', name: 'نجّار' },
    { id: '4', name: 'فني تكييف' },
    { id: '5', name: 'أخرى' }
  ];
  constructor(private fb: FormBuilder, private router: Router) {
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
      const step3Controls = ['Description', 'CategoryId'];
      const isStep3Valid = step3Controls.every(key => this.registerForm.get(key)?.valid);
      if (!isStep3Valid) {
        step3Controls.forEach(key => this.registerForm.get(key)?.markAsTouched());
        return;
      }
    } else if (this.currentStep === 4) {
      // Address validation
      const step4Controls = ['City', 'Region'];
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
    // Prepare FormData for submission with files
    const formData = new FormData();
    
    // Append simple fields
    Object.keys(this.registerForm.value).forEach(key => {
      if (key !== 'WorkerSkills') {
         formData.append(key, this.registerForm.value[key]);
      }
    });
    // Append Skills
    const skills = this.workerSkills.value.filter((s: string) => s && s.trim().length > 0);
    skills.forEach((skill: string, index: number) => {
      formData.append(`WorkerSkills[${index}]`, skill);
    });
    // Append Files
    if (this.profileImageFile) formData.append('profileImage', this.profileImageFile);
    if (this.frontIdFile) formData.append('SSN_FrontImageURL', this.frontIdFile);
    if (this.backIdFile) formData.append('SSN_BackImageURL', this.backIdFile);
    console.log('Form Submit:', this.registerForm.value);
    console.log('Files:', { 
        profile: this.profileImageFile?.name, 
        front: this.frontIdFile?.name, 
        back: this.backIdFile?.name 
    });
    
    // TODO: Call your service to upload FormData
    // this.authService.registerWorker(formData).subscribe(...)
  }
  // Helper to get category name by ID
  getCategoryName(id: string): string {
    const cat = this.categories.find(c => c.id == id);
    return cat ? cat.name : '-';
  }
}