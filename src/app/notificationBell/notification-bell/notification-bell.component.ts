import { Component, OnInit } from '@angular/core';
import { NotificationBell, NotificationBellService } from '../notification-bell.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notification-bell.component.html',
  styleUrls: ['./notification-bell.component.css']
})
export class NotificationBellComponent implements OnInit {

  notifications: NotificationBell[] = [];
  unreadCount = 0;
  userId = 1;
  showDropdown = false;

  constructor(private notificationService: NotificationBellService) {}

  ngOnInit(): void {
    this.loadNotifications();

    setInterval(() => {
      this.loadNotifications();
    }, 10000);
  }

  loadNotifications() {
    this.notificationService.getUserNotifications(this.userId)
      .subscribe(data => {
        this.notifications = data.sort(
          (a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.unreadCount = this.notifications.filter(n => !n.read).length;
      });
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  markAllRead() {
    this.notificationService.markAllRead(this.userId)
      .subscribe(() => this.loadNotifications());
  }

  openNotification(n: NotificationBell) {
    if (n.orderId) {
      console.log('open order', n.orderId);
    }
    if (n.productId) {
      console.log('open product', n.productId);
    }
  }
}
