import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { OrderDto, OrderService } from '../order.service';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AdminNavbarComponent } from '../../components/admin-navbar/admin-navbar.component';
import { NavigationService } from '../../navigation.service';
import { WebsocketService } from '../../websocket/websocket.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink,NavbarComponent,AdminNavbarComponent],
  templateUrl: './orders-list.component.html',
  styleUrls: ['./orders-list.component.css']
})
export class OrdersListComponent implements OnInit {
  orders: OrderDto[] = [];
  selectedOrder: OrderDto | null = null;

  currentPage: number = 0;
  pageSize: number = 8;
  totalPages: number = 0;
  totalItems: number | undefined;
  selectedStatus: string = 'ALL';
  loading: any;
  

  constructor(
    private orderService: OrderService,
    public  authService: AuthService,
    private router: Router,
    public navigate:NavigationService,
    private cdr: ChangeDetectorRef,
    private websocketService: WebsocketService
  ) {}

  ngOnInit(): void {
    this.loadOrders(this.currentPage);

this.websocketService.getOrderUpdates().subscribe((msg: any) => {
  if (msg.type === 'NEW_ORDER') {
    console.log('🆕 New order placed');
    this.loadOrders(this.currentPage);
  }

  if (msg.type === 'ORDER_STATUS_UPDATE') {
    const index = this.orders.findIndex(o => o.id === msg.orderId);
    if (index !== -1) {
      this.orders[index].status = msg.newStatus;
      this.cdr.detectChanges();
    }
  }
});
  }

  isAdmin(): boolean {
    return this.authService.hasRole('ADMIN');
  }

  loadOrders(page: number = 0) {
  const status = this.selectedStatus === 'ALL' ? undefined : this.selectedStatus;

  if (this.isAdmin()) {
    this.orderService.getAllOrders(page, this.pageSize, status).subscribe({
      next: (data) => {
        console.log('pagination data:', data);
        this.orders = data.content;
        this.currentPage = data.currentPage;
        this.totalPages = data.totalPages;
        this.totalItems = data.totalItems;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to fetch all orders', err);
      }
    });
  } else {
    const userId = Number(localStorage.getItem('user_id'));

    if (!userId) {
      console.warn('⚠️ User ID missing, retrying after short delay...');
      setTimeout(() => {
        const storedUserId = Number(localStorage.getItem('user_id'));
        if (storedUserId) {
          this.loadOrders(page);
        } else {
          Swal.fire({
            icon: 'warning',
            title: 'Login Required',
            text: 'Please login to view your orders.'
          });
          this.router.navigate(['/login']);
        }
      }, 500);
      return;
    }

    if (this.loading) return;
    this.loading = true;

    this.orderService.getOrdersForUser(userId, page, this.pageSize, status).subscribe({
      next: (data: any) => {
        console.log('pagination data:', data);
        this.orders = data.content;
        this.currentPage = data.currentPage;
        this.totalPages = data.totalPages;
        this.totalItems = data.totalItems;
        this.cdr.detectChanges();
        this.loading = false; // ✅ Added
      },
      error: (err) => {
        console.error('❌ Failed to load user orders', err);
        this.loading = false; // ✅ Added
      }
    });
  }
}
  nextPage() {
    if (this.currentPage + 1 < this.totalPages) {
      this.loadOrders(this.currentPage + 1);
    }
  }

  prevPage() {
    if (this.currentPage > 0) {
      this.loadOrders(this.currentPage - 1);
    }
  }

  viewOrder(orderId: number) {
    this.orderService.getOrderById(orderId).subscribe({
      next: (res) => {
        this.selectedOrder = res;
      },
      error: (err) => {
        console.error('Failed to load order', err);
        Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Failed to load order details.'
});
      }
    });
  }

  applyFilter() {
    if (this.selectedStatus === 'ALL') {
      this.loadOrders(this.currentPage);
    } else {
      this.orders = this.orders.filter(o => o.status === this.selectedStatus);
    }
  }
  clearFilter() {
    this.selectedStatus = 'ALL';
    this.loadOrders(0);
  }



  cancelOrder(orderId: number) {
  this.orderService.cancelOrder(orderId).subscribe({
    next: (res) => {
      console.log("Order cancelled", res);
      this.loadOrders();
    },
    error: (err) => console.error(err)
  });
  }

  nextStatus(order: any) {
  if (order.status === 'CANCELLED' || order.status === 'DELIVERED') return;

  let next: string | null = null;

  switch(order.status) {
    case 'PLACED':
      next = 'PACKED';
      break;
    case 'PACKED':
      next = 'SHIPPED';
      break;
    case 'SHIPPED':
      next = 'DELIVERED';
      break;
    default:
      next = null;
  }

  if(next) {
    this.updateStatus(order.id, next);
  }
}


  updateStatus(orderId: number, status: string) {
    const order = this.orders.find(o => o.id === orderId);
  if (!order) return;

  if (order.status === 'CANCELLED') {
    Swal.fire({
  icon: 'error',
  title: 'Not Allowed',
  text: 'Cancelled orders cannot be updated'
});
    return;
  }
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      
     next: () => {
      order.status = status; // update locally
       this.cdr.detectChanges();
    },
      error: (err) => {
        console.error('Failed to update status', err);
        Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Failed to update status.'
});
      }
    });
  }
}
