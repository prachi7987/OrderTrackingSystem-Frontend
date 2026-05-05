import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-customer-dashboard',
  imports: [CommonModule,FormsModule,RouterLink],
  templateUrl: './customer-dashboard.component.html',
  styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent implements OnInit{
  userEmail: string;
  searchQuery: string = '';
  isDropdownOpen: boolean = false;
    showProfile = false;
  userDetails: any = null;

toggleDropdown(): void {
  this.isDropdownOpen = !this.isDropdownOpen;
}
ngOnInit(): void {
  this.router.navigate(['/all-products']);
}

constructor(private authService: AuthService, private router: Router,private http:HttpClient) {
 const email = this.authService.getUserEmail();
  if (email) {
    this.userEmail = email;
  } else {
    this.userEmail = 'Unknown User';
  }
}
logout(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}


   viewProfile() {
    this.showProfile = true;
    this.isDropdownOpen = false;
    this.loadUserDetails();
  }

  closeProfile() {
    this.showProfile = false;
  }

loadUserDetails() {
    const userId = Number(localStorage.getItem("user_id"));
    const token = this.authService.getToken();

    if (!userId || !token) return;

    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

    this.http.get(`http://localhost:8080/api/auth/${userId}`, { headers }).subscribe({
      next: (data) => {
        this.userDetails = data;
      },
      error: (err) => console.error("Error fetching profile", err)
    });
  }
}
