import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {

  token: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  passwordError: string = '';
  confirmError: string = '';

  constructor(
    private route: ActivatedRoute,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
  }

  submit() {
    this.passwordError = '';
    this.confirmError = '';

    // 🔹 validations
    if (!this.newPassword) {
      this.passwordError = 'Please enter new password';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordError = 'Password must be at least 6 characters';
      return;
    }

    if (!this.confirmPassword) {
      this.confirmError = 'Please confirm password';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.confirmError = 'Passwords do not match';
      return;
    }

    if (!this.token) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Link',
        text: 'Token missing or invalid'
      });
      return;
    }

    // 🔹 API call
    this.auth.resetPassword(this.token, this.newPassword).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Password Reset',
          text: 'Password updated successfully',
          timer: 2000,
          showConfirmButton: false
        });

        this.router.navigate(['/login']);
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Invalid or expired token'
        });
      }
    });
  }
}