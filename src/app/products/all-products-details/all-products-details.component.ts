import { Component } from '@angular/core';
import { ProductService } from '../product.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from '../../components/admin-navbar/admin-navbar.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-all-products-details',
  imports: [CommonModule, FormsModule, RouterLink, AdminNavbarComponent],
  templateUrl: './all-products-details.component.html',
  styleUrls: ['./all-products-details.component.css']
})
export class AllProductsDetailsComponent {

  products: any[] = [];
  nameFilter: string = '';
  minPrice?: number;
  maxPrice?: number;
  page: number = 0;
  size: number = 5;
  totalPages: number = 0;
  categoryFilter: string = '';
  categories: string[] = [];

  constructor(private productService: ProductService, private routes: Router) {
     this.categories = this.productService.categories;
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(page: number = 0) {
  this.page = page;
  if (this.categoryFilter) {
      this.productService.getProductsByCategory(this.categoryFilter)
        .subscribe({
          next: (res) => { this.products = res; this.totalPages = 1; },
          error: (err) => console.error(err)
        });
    }  else {
  this.productService.allProducts(this.page, this.size).subscribe({
    next: (res: any) => {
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


  toggleProductStatus(product: any) {
    this.productService.toggleStatus(product.id, !product.isActive).subscribe({
      next: () => { 
        product.active = !product.isActive; 
        Swal.fire({
  icon: 'success',
  title: 'Updated',
  text: 'Status updated!'
});
        this.loadProducts(this.page);
      },
      error: () => Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Failed to update status'
})
    });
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


  searchProducts(page: number = 0) {
    this.page = page;

    const minPriceToSend = (this.minPrice && this.minPrice > 0) ? this.minPrice : undefined;
    const maxPriceToSend = (this.maxPrice && this.maxPrice > 0) ? this.maxPrice : undefined;
    if (this.categoryFilter) {
      this.productService.searchProductsByCategory(this.categoryFilter, this.nameFilter)
        .subscribe({
          next: (res) => { this.products = res; this.totalPages = 1; },
          error: (err) => console.error(err)
        });
    } else {

    this.productService.allProductsWithFilters(this.nameFilter, minPriceToSend, 
      maxPriceToSend, this.page, this.size).subscribe({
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

  deleteProduct(id: number) {
  Swal.fire({
    title: 'Are you sure?',
    text: 'You want to delete this product?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel'
  }).then((result) => {
    if (result.isConfirmed) {

      this.productService.delete(id).subscribe({
        next: (res: any) => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Product deleted successfully!'
          });

          this.products = this.products.filter(p => p.id !== id);
          this.loadProducts();
        },
        error: (err) => {
          console.error(err);

          const msg = err.error?.error || err.error?.message || "Cannot delete this product";

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: msg
          });

          if (err.status === 400 && msg.includes("linked with orders")) {
            this.products = this.products.map(p => 
              p.id === id ? { ...p, deleted: true } : p
            ).filter(p => !p.deleted);
          }
        }
      });

    }
  });
}


  isNonDeletable(status: string): boolean {
  const nonDeletableStatuses = ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED'];
  return nonDeletableStatuses.includes(status);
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
}
