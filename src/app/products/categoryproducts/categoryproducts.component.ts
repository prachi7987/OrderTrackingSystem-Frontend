import { Component } from '@angular/core';
import { Product, ProductService } from '../product.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-categoryproducts',
  imports: [FormsModule,CommonModule,RouterLink],
  templateUrl: './categoryproducts.component.html',
  styleUrl: './categoryproducts.component.css'
})
export class CategoryProductsComponent {
  
}