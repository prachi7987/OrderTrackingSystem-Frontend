import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../product.service';
import { AdminNavbarComponent } from '../../components/admin-navbar/admin-navbar.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-update-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink,AdminNavbarComponent],
  templateUrl: './update-products.component.html',
  styleUrls: ['./update-products.component.css']
})
export class UpdateProductsComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  productId!: number;
  product: any = {
    name: '',
    description: '',
    price: 1,
    stock: 1
  };
  selectedFile: File | null = null;
    priceMessage: string = '';
stockMessage: string = '';
canSubmit: boolean = true;
categories: string[] = [];


  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.categories = this.productService.getCategories();
  }

  ngOnInit(): void {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    console.log("Product ID : "+this.productId)
    this.loadProduct();
  }

  loadProduct() {
    this.productService.getById(this.productId).subscribe({
      next: (res) => {
        this.product = res;
      },
      error: (err) => console.error('Error fetching product:', err)
    });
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

  updateProduct() {
      this.checkPriceStock();
      if (!this.canSubmit) return;
  this.productService.update(this.productId, this.product, this.selectedFile!).subscribe({
    next: () => {
      Swal.fire({
  icon: 'success',
  title: 'Success',
  text: 'Product updated successfully!'
});
      this.router.navigate(['/details']);
    },
    error: (err) => {
      console.error('Error updating product:', err);
      Swal.fire({
  icon: 'error',
  title: 'Error',
  text: 'Failed to add product'
});
    }
  });
}

}
