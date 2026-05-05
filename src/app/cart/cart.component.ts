import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CartItem, CartService } from './cart.service';
import { AuthService } from '../auth/auth.service';
import { OrderService } from '../orders/order.service';
import { NavbarComponent } from '../components/navbar/navbar.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule,NavbarComponent],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  role: string | null | undefined;

  constructor(private cartService: CartService, private router: Router, public  authService: AuthService,
    private orderService:OrderService){}

  ngOnInit(): void {
    if(!this.authService.isLoggedIn()){
      this.router.navigate(['/login']);
    }
    this.role = localStorage.getItem("user_role");
    this.loadCart();

  }

  loadCart() {
    this.cartItems = this.cartService.getCartItems();
  }

  increaseQuantity(item: CartItem) {
  this.cartService.updateCartQuantity(item.productId, item.quantity + 1);
  this.loadCart();
}

decreaseQuantity(item: CartItem) {
  if (item.quantity > 1) {
    this.cartService.updateCartQuantity(item.productId, item.quantity - 1);
    this.loadCart();
  }
}

updateQuantity(item: CartItem, event: any) {
  const newQuantity = Number(event.target.value);
  this.cartService.updateCartQuantity(item.productId, newQuantity);
  this.loadCart();
}

 
  removeItem(item: CartItem) {
    this.cartService.removeFromCart(item.productId);
     this.loadCart();
  }

  clearCart() {
    this.cartService.clearCart();
    this.loadCart();
  }

  getCartTotal(): number {
    return this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

 checkout() {
  if (!this.authService.isLoggedIn()) {
     Swal.fire({
      icon: 'warning',
      title: 'Login Required',
      text: 'Please login first to place an order.'
    });
    this.router.navigate(['/login']);
    return;
  }

  const userId = localStorage.getItem("user_id"); // You'll need to get this (see below 👇)
  if (!userId) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'User ID not found. Please login again.'
    });
    this.router.navigate(['/login']);
    return;
  }
  const cartItems = this.cartService.getCartItems();

  const outOfStockItem = cartItems.find(item => item.stock <= 0);
  if (outOfStockItem) {
   Swal.fire({
      icon: 'error',
      title: 'Out of Stock',
      text: `${outOfStockItem.name} is out of stock!`
    });
  return;
  }
const overQuantityItem = this.cartItems.find(item => item.quantity > item.stock);
if (overQuantityItem) {
     Swal.fire({
      icon: 'warning',
      title: 'Limited Stock',
      text: `Only ${overQuantityItem.stock} left for ${overQuantityItem.name}`
    });
    return;
}

  const orderRequest = {
    userId: userId,
    items: cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }))
  };
  console.log("UserId: " + orderRequest.userId);
  orderRequest.items.forEach(item => {
  console.log("ProductId: " + item.productId + " | Quantity: " + item.quantity);
  });


   this.orderService.placeOrder(orderRequest).subscribe({
    next: (res) => {
       Swal.fire({
        icon: 'success',
        title: 'Order Placed!',
        text: 'Your order has been placed successfully.'
      });
      this.cartService.clearCart();
      this.router.navigate(['/orders-list']);
    },
    error: (err) => {
      console.error(err);
      if (err.status === 403 || err.status === 401) {
         Swal.fire({
          icon: 'error',
          title: 'Unauthorized',
          text: 'You are not authorized. Please login.'
        });
        this.router.navigate(['/login']);
      } else if(err.status === 400 && err.error?.message) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error.message
        });
      } else {
         Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: 'Failed to place order.'
        });
      }
    }
  });
}
}