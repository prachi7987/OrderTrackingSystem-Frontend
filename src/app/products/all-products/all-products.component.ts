import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../product.service';
import { CartItem, CartService } from '../../cart/cart.service';
import { WebsocketService } from '../../websocket/websocket.service';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AuthService } from '../../auth/auth.service';
import { CartComponent } from '../../cart/cart.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-all-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink,NavbarComponent,CartComponent],
  templateUrl: './all-products.component.html',
  styleUrls: ['./all-products.component.css']
})
export class AllProductsComponent implements OnInit {

  products: any[] = [];
  nameFilter: string = '';
  minPrice?: number;
  maxPrice?: number;
   page: number = 0;
  size: number = 10;
  totalPages: number = 0;
  isLogin:boolean = false;
   categoryFilter: string = ''; 
   categories: string[] = [];


  constructor(private productService: ProductService,private routes: Router,private cartServ : CartService,
     private websocketService:WebsocketService,private auth:AuthService) {}

  ngOnInit(): void {
    this.isLogin = this.auth.isLoggedIn();
     this.categories = this.productService.categories;
    this.loadProducts(this.page);

     this.websocketService.getProductUpdates().subscribe(update => {
      console.log('🔄 Product update event:', update);

      this.loadProducts(this.page);

      const index = this.products.findIndex(p => p.id === update.id);
      if (index !== -1) {
        this.products[index].isActive = update.isActive;
      }
    });
  }

  loadProducts(page: number = 0) {
    this.page = page;
    if (this.categoryFilter) {
    this.productService.getProductsByCategory(this.categoryFilter)
      .subscribe({
        next: (res) => {
          this.products = res;
          this.totalPages = 1;
        },
        error: (err) => console.error(err)
      });
    }  else {
    this.productService.allProductsForCustomer(this.page, this.size).subscribe({
      next: (res: any) => {
        console.log("all products "+res);
        this.totalPages = res.totalPages || 1;
         this.products = res.content?.map((p: any) => ({
        ...p,
        active: p.isActive ?? false
      })) || [];
      this.totalPages = res.totalPages || 1;
      },
      error: (err) => console.error(err)
    });
  }
  }

  searchProducts(page: number = 0) {
    this.page = page;
    if (this.categoryFilter) {
      this.productService.searchProductsByCategory(this.categoryFilter, this.nameFilter)
        .subscribe({
          next: (res) => { this.products = res; this.totalPages = 1; },
          error: (err) => console.error(err)
        });
    } else {

    const minPriceToSend = (this.minPrice && this.minPrice > 0) ? this.minPrice : undefined;
    const maxPriceToSend = (this.maxPrice && this.maxPrice > 0) ? this.maxPrice : undefined;

    this.productService.allProductsWithFilters(this.nameFilter, minPriceToSend, 
    maxPriceToSend, this.page, this.size)
      .subscribe({
        next: (res: any) => {
          this.products = res.content?.map((p: any) => ({ ...p, active: p.isActive })) || [];
          this.totalPages = res.totalPages || 1;
          
        },
        error: (err) => {
          console.error("Error searching products:", err);
        }
      });
    }
  }

  onCategoryChange() {
    this.loadProducts(0);
  }

  cart: any[] = [];

  addToCart(product: any) {

  if (!this.auth.isLoggedIn()) {
      Swal.fire({
  icon: 'warning',
  title: 'Login Required',
  text: 'Please login first to add items to cart!'
});
      this.routes.navigate(['/login']);
      return;
  }
  const cartItem: CartItem = {
    imageUrl:product.imageUrl,
    productId: product.id,
    name: product.name,
    price: product.price,
    quantity: 1,
    stock: product.stock
  };

  this.cartServ.addToCart(cartItem);

  Swal.fire({
  icon: 'success',
  title: 'Added!',
  text: `${product.name} added to cart!`
});
  console.log('Cart:', this.cartServ.getCartItems());
}

buyNow(product: any) {
    const item: CartItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
      stock: product.stock
    };

    this.cartServ.buyNow(item);
    this.routes.navigate(['/cart']);
  }

  nextPage() {
    if (this.page + 1 < this.totalPages) {
      this.loadProducts(this.page + 1);
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.loadProducts(this.page - 1);
    }
  }

  viewProduct(id: number) {
  this.routes.navigate(['/product', id]);
}

  checkPrice(type: 'min' | 'max') {
  if (type === 'min' && this.minPrice !== undefined && this.minPrice <= 0) {
    Swal.fire({
  icon: 'warning',
  title: 'Invalid Price',
  text: 'Min Price should be 1 or more'
});
    this.minPrice = 1;
  }
  if (type === 'max' && this.maxPrice !== undefined && this.maxPrice <= 0) {
    Swal.fire({
  icon: 'warning',
  title: 'Invalid Price',
  text: 'Max Price should be 1 or more'
});
    this.maxPrice = 1;
  }
}
}
