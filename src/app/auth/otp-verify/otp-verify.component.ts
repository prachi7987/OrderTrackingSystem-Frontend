import { Component } from '@angular/core';
import { AuthService } from '../auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-otp-verify',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './otp-verify.component.html',
  styleUrl: './otp-verify.component.css'
})
export class OtpVerifyComponent {
otp: string = '';
  email: any;

  constructor(private auth: AuthService, private router: Router) {
    const storedEmail = localStorage.getItem('email');
    if (storedEmail) {
      this.email = storedEmail;
    }
  }

  verifyOtp() {
  this.auth.verifyOtp(this.email, this.otp).subscribe({
    next: (res: any) => {
      Swal.fire({
        icon: 'success',
        title: 'Verified',
        text: 'OTP verified successfully!'
      });

      localStorage.removeItem('email');

      this.auth.notifyUserAdded();
      console.log('🔔 OTP Verify → userAdded event fired');

      this.router.navigate(['/login']);
    },
    error: (err) => {
      Swal.fire({
        icon: 'error',
        title: 'Invalid OTP',
        text: 'Invalid or expired OTP'
      });

      console.error(err);
    }
  });
}
}
