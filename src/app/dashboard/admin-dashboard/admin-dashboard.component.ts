import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { WebsocketService } from '../../websocket/websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule,FormsModule,RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit, OnDestroy{

  userEmail :string;
  searchQuery: string = '';
  isDropdownOpen = false;
  showProfile = false;
  userDetails: any = null;
  private wsSub!: Subscription;
 lowStockMessage!: string;

  ngOnInit() {
    this.router.navigate(['/chart']);
    this.wsSub = this.wsService.getAdminUpdates().subscribe(msg => {
      if (msg.message) {
        this.lowStockMessage = msg.message;
        
        console.log('Low stock alert for admin:', msg.message);
      }
    });
  }

  ngOnDestroy() {
    if (this.wsSub) {
      this.wsSub.unsubscribe();
    }
  }
  

  constructor(private router: Router,private authService:AuthService,private http:HttpClient,private wsService:WebsocketService) {
    const email = this.authService.getUserEmail();
  if (email) {
    this.userEmail = email;
  } else {
    this.userEmail = 'Unknown User';
  }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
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

  logout(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}
}
