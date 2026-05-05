import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  user = {
    username: '',
    password: ''
  };

   emailError: string = '';
  passwordError: string = '';
  loginError: string = '';

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    
    localStorage.clear()
    this.emailError = '';
    this.passwordError = '';
    this.loginError = '';

    if (!this.user.username) {
      this.emailError = 'Please enter your username';
      return;
    }

    if (!this.user.password) {
      this.passwordError = 'Please enter your password';
      return;
    }

    this.auth.login(this.user).subscribe({
      next: (res: any) => {
        if (res && res.token) {
          localStorage.setItem('auth_token', res.token);
           localStorage.setItem('user_username', res.username);
          localStorage.setItem('user_role', res.role);
          localStorage.setItem("user_id",res.userId);
          console.log("Token : "+res.token);
          
          Swal.fire({
  icon: 'success',
  title: 'Login Successful',
  text: 'Welcome back!'
});
          if (res.role === 'ADMIN') {
            this.router.navigate(['/admin-dashboard']);
          } else if (res.role === 'CUSTOMER') {
            this.router.navigate(['/customer-dashboard']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          Swal.fire({
  icon: 'error',
  title: 'Login Failed',
  text: 'Please try again.'
});
        }
      },
     error: (err) => {
  this.emailError = '';
  this.passwordError = '';

  const errorData = err.error || {};

  if (err.status === 400) {
    // Backend validation errors
    if (errorData.password) {
      this.passwordError = errorData.password;
    }
    if (errorData.username) {
      this.emailError = errorData.username;
    }

    // User not registered
    if (errorData.error && errorData.error.includes('User not registered')) {
      Swal.fire({
  icon: 'warning',
  title: 'Not Registered',
  text: 'User not registered. Please register first.'
});
      this.router.navigate(['/register']);
    }
    // Invalid credentials
    else if (errorData.error && errorData.error.includes('Invalid')) {
      Swal.fire({
  icon: 'error',
  title: 'Invalid Credentials',
  text: 'Please check your email or password.'
});
      this.router.navigate(['/register']);
    } else if (errorData.error.includes('blocked')) {
      this.loginError = errorData.error; // "Your account is blocked. Please contact admin."
    } else {
      this.loginError = errorData.error;
    }

  } 
  else if (err.status === 401) {
    Swal.fire({
  icon: 'warning',
  title: 'Unauthorized',
  text: 'User not registered. Please register first.'
});
  } 
  else {
    Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Something went wrong. Please try later.'
});
  }

  console.error(err);
}

    });
  }
}
