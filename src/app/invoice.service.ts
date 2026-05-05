import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InvoiceService {

  private baseUrl = 'http://localhost:8080/orders';
  constructor(private http: HttpClient) {}

  downloadInvoice(orderId: number) {
    const token = localStorage.getItem('auth_token')
    const headers = new HttpHeaders({
      Authorization : `Bearer ${token}`,
    });
    return this.http.get(`${this.baseUrl}/${orderId}/invoice`, { responseType: 'blob',headers });
  }
}
