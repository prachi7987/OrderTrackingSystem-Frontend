// src/app/components/navbar/navbar.component.ts
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../notification/notification.service';
import { WebsocketService } from '../../websocket/websocket.service';
import { CartService } from '../../cart/cart.service';
import { NotificationBell, NotificationBellService } from '../../notificationBell/notification-bell.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  userEmail: string = '';
  searchQuery: string = '';
  isDropdownOpen: boolean = false;
  showProfile: boolean = false;
  userDetails: any = null;
  notifications: any[] = [];
  

  role: string | null = localStorage.getItem("user_role")?.trim().toUpperCase() || null;
  userId: number | undefined;
  unreadCount = 0;

  cartCount: number = 0;
  isLogin = false;
   

  constructor(
    public authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private wsService: WebsocketService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem("user_id"));
    this.isLogin = this.authService.isLoggedIn();

    this.cartService.cart$.subscribe(items => {
      this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
    });

    if (this.userId) {
      this.loadNotifications();
    }

    // Subscribe to WebSocket for real-time notifications
    this.wsService.getOrderUpdates().subscribe((notif: any) => {
      const tempNotif = { ...notif, id: Date.now(), read: false };
      this.notifications.unshift(tempNotif);
      this.unreadCount++;
      this.cdr.detectChanges();


      if (this.userId && notif.type === 'ORDER_STATUS') {
        this.notificationService.sendNotification(
          notif.message,
          notif.type,
          this.userId
        ).subscribe({
          next: (savedNotif) => {
            const index = this.notifications.findIndex(n => n.id === tempNotif.id);
            if (index !== -1) this.notifications[index] = savedNotif;
            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error saving notification:', err)
        });
      }
    });

    const email = this.authService.getUserEmail();
    this.userEmail = email || 'Unknown User';
    this.loadUserDetails();
  }

  private loadNotifications() {
    if (!this.userId) return;
    this.notificationService.fetchUserNotifications(this.userId).subscribe({
      next: (notifs) => {
        this.notifications = notifs.map(n => ({
          ...n,
          createdAt: n.createdAt ? new Date(n.createdAt) : new Date()
        }));
        this.unreadCount = this.notifications.filter(n => !n.read).length;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error fetching notifications', err)
    });
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  viewProfile(): void {
    this.showProfile = true;
    this.isDropdownOpen = false;
    this.loadUserDetails();
  }

  closeProfile(): void {
    this.showProfile = false;
  }

  markAllRead(): void {
  if (!this.userId) return;

  this.notificationService.markAllReadOnServer(this.userId).subscribe({
      next: () => {
        this.notifications.forEach(n => n.read = true);
        this.unreadCount = 0;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to mark all read', err)
    });

  this.notificationService.markAllReadOnServer(this.userId).subscribe({
    next: () => {
      console.log('✅ All notifications marked as read on server');

    
      this.notificationService.fetchUserNotifications(this.userId!).subscribe({
        next: (data) => {
          this.notifications = data.map(n => ({
            ...n,
            read: true, 
            createdAt: n.createdAt ? new Date(n.createdAt) : new Date()
          }));
          this.unreadCount = 0;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to fetch notifications after markAllRead', err)
      });
    },
    error: (err) => console.error('❌ Failed to mark all read:', err)
  });
}

  goToNotification(notification: any, event: Event) {
    event.stopPropagation();
    this.isDropdownOpen = false;

    if (notification.type === 'ORDER_STATUS' && notification.orderId) {
      this.router.navigate(['/orders-list']);
      notification.read = true;
      this.unreadCount = this.notifications.filter(n => !n.read).length;
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  loadUserDetails(): void {
    const userId = Number(localStorage.getItem("user_id"));
    const token = this.authService.getToken();
    if (!userId || !token) return;

    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.get(`http://localhost:8080/api/auth/${userId}`, { headers }).subscribe({
      next: (data) => { this.userDetails = data; },
      error: (err) => console.error('Error fetching profile', err)
    });
  }
}
