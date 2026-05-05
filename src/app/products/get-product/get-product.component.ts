import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../product.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-get-product',
  imports: [CommonModule],
  templateUrl: './get-product.component.html',
  styleUrl: './get-product.component.css'
})
export class GetProductComponent {
product: any;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.getProductById(+id);
    }
  }

  getProductById(id: number) {
    this.productService.getById(id).subscribe({
      next: (res) => {
        this.product = res;
      },
      error: (err) => console.error(err)
    });
  }
}