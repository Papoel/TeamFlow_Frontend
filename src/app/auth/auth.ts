import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {tap, catchError} from 'rxjs';
import {throwError} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  // API URL from environment variables
  private apiUrl = 'https://localhost:8000/api/auth/login_check';

  // Constructeur
  constructor(private http: HttpClient) {}

  login(nni: string, password: string) {
    return this.http.post(this.apiUrl, { nni, password }).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getUserInfo(): any {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
      // Decode JWT token (base64 decode the payload part)
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem('token');
  }

}
