import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {

  email: string = '';
  emailError: string = '';

  constructor(private auth: AuthService) {}

  submit() {
  this.emailError = '';

  // 🔹 Validation
  if (!this.email) {
    this.emailError = 'Please enter your email';
    return;
  }

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/;
  if (!emailPattern.test(this.email)) {
    this.emailError = 'Invalid email format';
    return;
  }

  // 🔥 Loading alert (important UX)
  Swal.fire({
    title: 'Sending...',
    text: 'Please wait',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  // 🔹 API Call
  this.auth.forgotPassword(this.email).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Email Sent ✅',
        text: 'Reset link has been sent to your email',
        confirmButtonText: 'OK'
      });
    },
    error: (err) => {
      let message = 'Failed to send reset link';

      // 🔥 Custom backend error handling
      if (err.status === 404) {
        message = '❌ Email not registered';
      } else if (err.error) {
        message = err.error;
      }

      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: message
      });
    }
  });
}
}