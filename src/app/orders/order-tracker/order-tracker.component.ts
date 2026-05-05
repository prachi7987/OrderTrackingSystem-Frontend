import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../order.service';
import { InvoiceService } from '../../invoice.service';
import { NavigationService } from '../../navigation.service';
import { NavbarComponent } from '../../components/navbar/navbar.component';

@Component({
  selector: 'app-order-tracker',
  imports: [CommonModule,FormsModule,RouterLink,NavbarComponent],
  templateUrl: './order-tracker.component.html',
  styleUrl: './order-tracker.component.css'
})
export class OrderTrackerComponent {
  orderId!: number;
  orderDate!: string;
  amount!: number;
  step: number = 1;
  status!: string; 
  orderStatus: string = '';
   orderItems: any[] = []; 

  steps = ["Placed", "Packed", "Shipped", "Delivered"];

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private invoiceService:InvoiceService,
    public navigate:NavigationService
  ) {}

  ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
      let idParam = Number(this.route.snapshot.paramMap.get('id'));
    console.log(" ID : "+idParam)
    if (idParam) {
      this.orderId = +idParam;
      this.loadOrder(this.orderId);
      setInterval(() => {
        this.loadOrder(this.orderId);
      }, 50);
    
    } else {
      console.error("Order ID not found in route");
    }
  });
}

  loadOrder(orderId: number) {
    this.orderService.getOrderById(orderId).subscribe(order => {
      this.orderId = order.id;
      this.status = order.status;
      this.orderDate = order.createdAt;
      this.amount = order.totalAmount;
      this.orderItems = order.items?.map((item: any) => ({
        ...item,
        category: item.category || 'N/A',
      })) || [];
      console.log(this.orderId);

      switch (order.status) {
        case 'PLACED': this.step = 1; break;
        case 'PACKED': this.step = 2; break;
        case 'SHIPPED': this.step = 3; break;
        case 'DELIVERED': this.step = 4; break;
         case 'CANCELLED': this.step = -1; break;
        default: this.step = 1;
      }
      this.orderStatus = order.status;
    });
  }

  downloadInvoice(orderId: number) {
    this.invoiceService.downloadInvoice(orderId).subscribe((blob: Blob) => {

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `invoice_${orderId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    }, error => {
      console.error("Invoice download failed", error);
    });
  }

}
