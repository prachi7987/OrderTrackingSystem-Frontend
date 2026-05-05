import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { WebsocketService } from '../../websocket/websocket.service';
import { NotificationService } from '../../notification/notification.service';
import { NotificationBell, NotificationBellService } from '../../notificationBell/notification-bell.service';

@Component({
  selector: 'app-admin-navbar',
  imports: [CommonModule, FormsModule, RouterLink,RouterModule],
  templateUrl: './admin-navbar.component.html',
  styleUrls: ['./admin-navbar.component.css']
})
export class AdminNavbarComponent implements OnInit {
  userEmail: string;
  searchQuery: string = '';
  isDropdownOpen = false;
  showProfile = false;
  userDetails: any = null;

  notifications: any[] = [];

  unreadCount = 0;
    private intervalId: any;

  constructor(
    private router: Router,
    private authService: AuthService,
    private http: HttpClient,
    private wsService:WebsocketService,
    private notificationService:NotificationService,
    private cdr: ChangeDetectorRef
  ) {
    const email = this.authService.getUserEmail();
    this.userEmail = email ? email : 'Unknown User';
  }

  ngOnInit() {
    this.loadUserDetails();
     this.subscribeWebSocket();

     this.http.get<any[]>('http://localhost:8080/api/notifications/admin').subscribe(data => {
    this.notifications = data.map(n => ({
      message: n.message,
      type: n.type || 'INFO',
      read: n.read || false,
      userId: n.userId,
      createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
      productId: n.productId
    }));
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  });

    this.wsService.getAdminUpdates().subscribe((notif: any) => {

  const notificationObj = {
    message: notif.message,
    type: notif.type || 'INFO',
    read: notif.read || false,
    createdAt: notif.createdAt ? new Date(notif.createdAt) : new Date(),
     productId: notif.productId
  };
  this.notifications.unshift(notificationObj);
  this.unreadCount++;
  console.log('📢 Low stock notification received:', notificationObj.message);
});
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

  private subscribeWebSocket() {
    this.wsService.getAdminUpdates().subscribe((notif: any) => {
      const notificationObj = {
        ...notif,
        read: false,
        createdAt: notif.createdAt ? new Date(notif.createdAt) : new Date()
      };
      this.notifications.unshift(notificationObj);
      this.unreadCount++;
      this.cdr.detectChanges();
    });
  }

 markAllRead() {
  if (!this.notifications || this.notifications.length === 0) return;

  this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    this.unreadCount = 0;


  const userId = Number(localStorage.getItem("user_id"));
  if (!userId) {
    console.error("User ID not found in localStorage");
    return;
  }

  this.notificationService.markAllReadOnServer(userId).subscribe({
    next: () => console.log("✅ All notifications marked as read on server"),
    error: (err) => console.error("❌ Failed to mark all read:", err)
  });
}


  trackById(index: number, notif: any) {
  return notif.id || notif.productId || index;
}
  goToProduct(notification: any) {
  if (!notification.productId) {
    console.warn('Notification has no productId');
    return;
  }

  if (notification['processing']) return;
  notification['processing'] = true;

  this.isDropdownOpen = false;

  this.router.navigate(['/update-product', notification.productId]).then(() => {

    notification.read = true;
    this.unreadCount = this.notifications.filter(n => !n.read).length;

    notification['processing'] = false;

    this.cdr.detectChanges();
  }).catch(err => {
    console.error('Navigation error', err);
    notification['processing'] = false;
  });
  }
}
