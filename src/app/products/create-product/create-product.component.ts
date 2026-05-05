import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../product.service';
import { AdminNavbarComponent } from '../../components/admin-navbar/admin-navbar.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-product',
  imports: [CommonModule,FormsModule,RouterLink,AdminNavbarComponent],
  templateUrl: './create-product.component.html',
  styleUrl: './create-product.component.css'
})
export class CreateProductComponent {

@ViewChild('fileInput') fileInput!: ElementRef;
product: any = {
    name: '',
    description: '',
    price: null,
    stock: null
  };
  selectedFile: File | null = null;
  priceMessage: string = '';
stockMessage: string = '';
canSubmit: boolean = true;
categories: string[] = [];

  constructor(private productService: ProductService,private routes:Router) {
    this.categories = this.productService.getCategories();
  }

  onFileSelected(event: any) {
     const file: File = event.target.files[0];
  if (file) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif','image/webp'];
    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
  icon: 'warning',
  title: 'Invalid File',
  text: 'Only PNG, JPG, JPEG, WEBP, GIF files are allowed.'
});
      this.fileInput.nativeElement.value = '';
        this.selectedFile = null;
      return;
    }
    this.selectedFile = file;
  }
  }

  checkPriceStock() {
  this.priceMessage = '';
  this.stockMessage = '';
  this.canSubmit = true;

  if (this.product.price <= 0) {
    this.priceMessage = '❌ Price must be greater than 0';
    this.canSubmit = false;
  }

  if (this.product.stock <= 0) {
    this.stockMessage = '❌ Stock must be greater than 0';
    this.canSubmit = false;
  }
  if (!this.product.category) {
      this.canSubmit = false;
    }
}

 addProduct() {
  this.checkPriceStock();
  if (!this.canSubmit) return;
  this.productService.create(this.product, this.selectedFile).subscribe({
    next: (res) => {
      Swal.fire({
  icon: 'success',
  title: 'Success',
  text: 'Product added successfully!'
});
      this.product = { name: '', description: '', price: null, stock: null, category: '' };
      this.selectedFile = null;
      this.routes.navigate(['/details']); 
    },
    error: (err) => {
      console.error("Error adding product:", err);
      Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Failed to add product'
});
    }
  });
}
}