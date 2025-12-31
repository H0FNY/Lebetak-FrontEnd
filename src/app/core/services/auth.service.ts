import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { LoginRequest, LoginResponse, UserInfo } from '../models/auth.models';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = 'https://lebetakv1.runasp.net/api/Account';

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
}
