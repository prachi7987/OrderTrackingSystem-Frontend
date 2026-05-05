import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HomePageComponent } from './home/home-page/home-page.component';
import { CommonModule } from '@angular/common';
import { RegisterComponent } from './auth/register/register.component';
import { OtpVerifyComponent } from './auth/otp-verify/otp-verify.component';
import { LoginComponent } from './auth/login/login.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard/admin-dashboard.component';
import { AllProductsComponent } from './products/all-products/all-products.component';
import { CreateProductComponent } from './products/create-product/create-product.component';
import { UpdateProductsComponent } from './products/update-products/update-products.component';
import { AllProductsDetailsComponent } from './products/all-products-details/all-products-details.component';
import { CustomerDashboardComponent } from './dashboard/customer-dashboard/customer-dashboard.component';
import { CartComponent } from './cart/cart.component';
import { OrdersListComponent } from './orders/orders-list/orders-list.component';
import { ChartComponent } from './chart/chart.component';
import { OrderTrackerComponent } from './orders/order-tracker/order-tracker.component';
import { WebsocketService } from './websocket/websocket.service';
import { UserlistComponent } from './auth/userlist/userlist.component';
import { AuthService } from './auth/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,HomePageComponent,CommonModule, RegisterComponent,OtpVerifyComponent,LoginComponent,
    AdminDashboardComponent,AllProductsComponent,CreateProductComponent,UpdateProductsComponent,AllProductsDetailsComponent,
  CustomerDashboardComponent,CartComponent,OrdersListComponent,ChartComponent,OrderTrackerComponent,UserlistComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'OrderTrackingSys';

  lowStockMessage: string = '';

  constructor(private websocketService: WebsocketService, private authService: AuthService,private router:Router) {}

  ngOnInit() {
    this.websocketService.getLowStockMessages().subscribe(msg => {
      this.lowStockMessage = msg;
      setTimeout(() => {
        this.lowStockMessage = '';
      }, 5000);
    });

     this.websocketService.getUserBlockMessages().subscribe(event => {
      const currentEmail = localStorage.getItem('user_email');
      if (event.type === 'LOGOUT' && event.email === currentEmail) {
        Swal.fire({
  icon: 'error',
  title: 'Account Blocked',
  text: 'Your account has been blocked by the admin. Please contact support.',
  confirmButtonText: 'OK'
});
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    });
  }
}
