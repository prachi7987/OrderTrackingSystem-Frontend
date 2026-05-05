import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {

  oldPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  oldError: string = '';
  newError: string = '';
  confirmError: string = '';

  constructor(public auth: AuthService, private router: Router) {}

  submit() {
    this.oldError = '';
    this.newError = '';
    this.confirmError = '';

    // 🔹 validations
    if (!this.oldPassword) {
      this.oldError = 'Enter old password';
      return;
    }

    if (!this.newPassword) {
      this.newError = 'Enter new password';
      return;
    }

    if (this.newPassword.length < 6) {
      this.newError = 'Password must be at least 6 characters';
      return;
    }

    if (!this.confirmPassword) {
      this.confirmError = 'Confirm your password';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.confirmError = 'Passwords do not match';
      return;
    }

    this.auth.changePassword(this.oldPassword, this.newPassword).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Password Changed',
          text: 'Please login again',
          timer: 2000,
          showConfirmButton: false
        });

        this.auth.logout();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error || 'Failed to change password'
        });
      }
    });
  }
}