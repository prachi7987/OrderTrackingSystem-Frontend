  import { Component } from '@angular/core';
  import { AuthService } from '../auth.service';
  import { Router, RouterLink } from '@angular/router';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import Swal from 'sweetalert2';

  @Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css']
  })
  export class RegisterComponent {
    user = {
      username: '',
      email: '',
      phoneNumber: '',
      password: ''
    };
    
  usernameError: string = '';
  emailError: string = '';
  passwordError: string = '';
  phoneNumberError:string = '';

    constructor(private auth: AuthService, private router: Router) {}

    register() {
      this.usernameError = '';
    this.emailError = '';
    this.passwordError = '';

    if (!this.user.username) {
      this.usernameError = 'Please enter your name';
      return;
    }

    if (!this.user.email) {
      this.emailError = 'Please enter your email';
      return;
    }

    // Email format regex
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/;
    if (!emailPattern.test(this.user.email)) {
      this.emailError = 'Invalid email format';
      return;
    }

    if (!this.user.password) {
      this.passwordError = 'Please enter password';
      return;
    }

    if (this.user.password.length < 6 || this.user.password.length > 20) {
      this.passwordError = 'Password must be between 6 and 20 characters';
      return;
    }

      localStorage.setItem("email",this.user.email);



      this.auth.register(this.user).subscribe({
        next: (res: any) => {
          Swal.fire({
  icon: 'success',
  title: 'Registered!',
  text: 'Registration successful! Please verify OTP.'
});
          this.router.navigate(['/verify']);
        },
        error: (err) => {
        if (err.status === 400 && err.error) {
          const errors = err.error;

          // Field-wise errors
          if (errors.username) this.usernameError = errors.username;
          if (errors.email) this.emailError = errors.email;
          if (errors.password) this.passwordError = errors.password;
          if(errors.phoneNumber) this.phoneNumberError = errors.phoneNumber;

          if (!errors.username && !errors.password && !errors.email || !errors.phoneNumber) {
            Swal.fire({
  icon: 'warning',
  title: 'Already Registered',
  text: 'Email already registered'
});
          }

        } else {
          Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Something went wrong. Please try again.'
});
        }

        console.error(err);
      }
      });
    }
  }
