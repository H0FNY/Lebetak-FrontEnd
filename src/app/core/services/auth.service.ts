import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { LoginRequest, LoginResponse, UserInfo, ClientRegisterDTO, WorkerRegisterDTO, OwnerRegisterDTO, AccountRegisterDTO } from '../models/auth.models';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // private readonly API_URL = 'https://lebetakv1.runasp.net/api/Account';
  private readonly API_URL = 'http://localhost:5291/api/Account';

  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private router = inject(Router);
  private isBrowser: boolean;
  public currentUser: Observable<UserInfo | null>;
  private currentUserSubject: BehaviorSubject<UserInfo | null>;
  private isAuthenticatedSubject: BehaviorSubject<boolean>;
  public isAuthenticated$: Observable<boolean>;

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);

    let storedUser: string | null = null;
    if (this.isBrowser) {
      storedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
      console.log('AuthService: Initializing. isBrowser=true. storedUser found?', !!storedUser);
    } else {
      console.log('AuthService: Initializing. isBrowser=false (Server).');
    }

    this.currentUserSubject = new BehaviorSubject<UserInfo | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();

    // Initialize authentication state AFTER isBrowser is set
    this.isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
    this.isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  }

  public get currentUserValue(): UserInfo | null {
    return this.currentUserSubject.value;
  }
  /**
   * Login user with email/username and password
   */
  login(credentials: LoginRequest): Observable<UserInfo> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<LoginResponse>(`${this.API_URL}/Login`, {
      text: credentials.text,
      password: credentials.password,
      rememberMe: credentials.rememberMe
    }, { headers }).pipe(
      tap(response => {

        const user: UserInfo = {
          id: response.id || '',
          email: response.email,
          name: response.userName || response.email.split('@')[0],
          token: response.token,
          image: response.image,
          role: response.role,
        };

        // Store in localStorage if remember me is checked
        if (this.isBrowser && credentials.rememberMe) {
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('authToken', response.token);
        }
        else if (this.isBrowser) {
          sessionStorage.setItem('currentUser', JSON.stringify(user));
          sessionStorage.setItem('authToken', response.token);
        }


        this.currentUserSubject.next(user);
      }),
      catchError(error => {

        return throwError(() => new Error(error.error?.message || 'فشل تسجيل الدخول'));
      })
    ) as Observable<UserInfo>;
  }

  /**
   * Logout user and clear all stored data
   */
  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('currentUser');
      sessionStorage.removeItem('authToken');
    }
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }


  getToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    return localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  }


  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const hasToken = this.hasToken();
    console.log('AuthService.isAuthenticated() called. Result:', hasToken);
    return hasToken;
  }




  /**
   * Check if token exists in localStorage or sessionStorage
   */
  private hasToken(): boolean {
    if (!this.isBrowser) {
      return false;
    }
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    console.log('AuthService.hasToken() checking storage. Token found?', !!token);
    return !!token;
  }
  /**
 * Register a new Client
 */
  registerClient(data: ClientRegisterDTO): Observable<any> {
    const formData = this.createFormData(data);
    return this.http.post(`${this.API_URL}/client-register`, formData);
  }

  /**
   * Register a new Worker
   */
  registerWorker(data: WorkerRegisterDTO): Observable<any> {
    const formData = this.createFormData(data);
    formData.append('Description', data.Description);
    formData.append('CategoryId', data.CategoryId.toString());
    formData.append('HourlyPrice', data.HourlyPrice.toString());
    formData.append('ExperienceYears', data.ExperienceYears.toString());

    if (data.WorkerSkills) {
      data.WorkerSkills.forEach((skill, index) => {
        formData.append(`WorkerSkills[${index}]`, skill);
      });
    }

    return this.http.post(`${this.API_URL}/worker-register`, formData);
  }

  /**
   * Register a new Owner
   */
  registerOwner(data: OwnerRegisterDTO): Observable<any> {
    const formData = this.createFormData(data);
    formData.append('CompaneyName', data.CompaneyName);
    formData.append('Descreption', data.Descreption);
    formData.append('CategoryId', data.CategoryId.toString());

    if (data.LogoImageUrl) {
      formData.append('LogoImageUrl', data.LogoImageUrl);
    }
    if (data.PannerUrl) {
      formData.append('PannerUrl', data.PannerUrl);
    }

    return this.http.post(`${this.API_URL}/owner-register`, formData);
  }

  private createFormData(data: AccountRegisterDTO): FormData {
    const formData = new FormData();
    formData.append('User_Name', data.User_Name);
    formData.append('email', data.email);
    formData.append('password', data.password);
    formData.append('Confirm_Password', data.Confirm_Password);
    formData.append('Phone_Number', data.Phone_Number);
    formData.append('First_Name', data.First_Name);
    formData.append('Last_Name', data.Last_Name);
    formData.append('City', data.City);
    formData.append('Region', data.Region);
    formData.append('Latitude', data.latitude);
    formData.append('Longitude', data.longitude);
    formData.append('Role', data.Role);

    if (data.Street) formData.append('Street', data.Street);
    if (data.ApartmentNumber) formData.append('ApartmentNumber', data.ApartmentNumber);
    if (data.LocationURL) formData.append('LocationURL', data.LocationURL);

    if (data.profileImage) {
      formData.append('ProfileImage', data.profileImage);
    }
    if (data.SSN_FrontImageURL) {
      formData.append('SSN_FrontImageURL', data.SSN_FrontImageURL);
    }
    if (data.SSN_BackImageURL) {
      formData.append('SSN_BackImageURL', data.SSN_BackImageURL);
    }

    return formData;
  }

  // Helper to convert form object to FormData (for partial updates if needed later)
  // ...
}
