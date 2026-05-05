import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface User {
  id: number;
  username: string;
  email: string;
  phoneNumber:string;
  role: string;
  blocked: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // tokenKey: string | null = localStorage.getItem("auth_token");
  private tokenKey: string = 'auth_token';
  private roleKey = 'user_role';
  private name = 'name';
  private apiUrl = 'http://localhost:8080/api/auth';

    private userAddedSource = new Subject<boolean>();
  userAdded$ = this.userAddedSource.asObservable();

  constructor(private http: HttpClient) {}

   notifyUserAdded() {
    console.log('✅ AuthService: Notifying user added event...');
    this.userAddedSource.next(true);
  }
  

  // 🟢 Register new user
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data, { responseType: 'text' });
  }

  // 🟢 Verify OTP
  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp }, { responseType: 'text' });
  }

  // 🟢 Login user
  login(data: any): Observable<any> {
    this.tokenKey = "auth_token"
    return this.http.post(`${this.apiUrl}/login`, data);
  }

forgotPassword(email: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/forgot-password`, { email }, {
    responseType: 'text'
  });
}

resetPassword(token: string, newPassword: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/reset-password`, {
    token,
    newPassword
  }, {
    responseType: 'text'
  });
}

changePassword(oldPassword: string, newPassword: string): Observable<any> {
  const token = localStorage.getItem("auth_token");

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  return this.http.post(`${this.apiUrl}/change-password`, {
    oldPassword,
    newPassword
  }, { headers, responseType: 'text' });
}

  getAllUsers(page: number = 0, size: number = 5) {
  const token = localStorage.getItem("auth_token");
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  let params = new HttpParams()
      .set("page", page.toString())
      .set("size", size.toString());

  return this.http.get<any>(this.apiUrl, { headers, params }); // returns paginated response
}
toggleUserBlock(id: number) {
  return this.http.put(`${this.apiUrl}/${id}/toggle-block`, {}, { responseType: 'text' });
}

  logout(): void {
    // localStorage.removeItem(tokenKey);
    localStorage.removeItem(this.roleKey);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_email");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_role");
  }

  // 🟢 Check if logged in
  isLoggedIn(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  // 🟢 Check role
  hasRole(role: string): boolean {
    return localStorage.getItem(this.roleKey) === role;
  }

  // 🟢 Save token & role after login
  saveAuthData(token: string, role: string, userId: number,name:string): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.roleKey, role);
    localStorage.setItem('user_id', userId.toString());
    localStorage.setItem(this.name,name);

  }

  // 🟢 Get token
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }



  getUserId(): number | null {
  const token = this.getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.userId || payload.sub || null; // based on how your backend sets the JWT payload
  } catch {
    return null;
  }
  }

  getUserEmail(): string | null {
  const token = this.getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.email || payload.sub || null; // depends on your backend
  } catch {
    return null;
  }
}
}
