import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NavigationService } from '../navigation.service';

export interface OrderItemDto {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  category:string;
}

export interface OrderDto {
  id: number;
  userId: number;
  createdAt: string;
  totalAmount: number;
  status: string;
  items: OrderItemDto[];
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private baseUrl = 'http://localhost:8080/api/orders';

  constructor(private http: HttpClient,private navigate:NavigationService) {}
  

  placeOrder(orderRequest: any): Observable<any> {    
    const token = localStorage.getItem('auth_token'); 
    if (!token) {
    throw new Error('No token found. Please login again.');
    }
      const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
      });
      return this.http.post<any>(`${this.baseUrl}`, orderRequest, { headers });
}


  getAllOrders(page: number = 0, size: number = 50, status?: string){
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization : `Bearer ${token}`,
  });
  let params = new HttpParams()
    .set("page", page.toString())
    .set("size", size.toString());

    if (status) {
    params = params.set("status", status);
  }

  return this.http.get<{
    content: any[];
    currentPage: number;
    totalItems: number;
    totalPages: number;
  }>(this.baseUrl, { headers, params });
}


  getOrdersForUser(userId: number,page: number = 0, size: number = 50,status?: string) {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
  });
  let params = new HttpParams()
    .set("page", page.toString())
    .set("size", size.toString());

    if (status) {
    params = params.set("status", status);
  }
  return this.http.get(`${this.baseUrl}/my/${userId}`, { headers,params });
}

getOrderById(orderId: number): Observable<OrderDto> {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
  });
  return this.http.get<OrderDto>(`${this.baseUrl}/${orderId}`, { headers });
}

cancelOrder(orderId: number) {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
  });
  return this.http.put(`http://localhost:8080/api/orders/${orderId}/cancel`, {},{headers, responseType: 'text'});
}


updateOrderStatus(orderId: number, status: string): Observable<string> {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
  });

  return this.http.put(
    `${this.baseUrl}/${orderId}/status?status=${status}`,
    {},
    { headers, responseType: 'text' }
  );
}


getAnalyticsSummarys(startDate?: string, endDate?: string): Observable<any> {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
  });

  let params = new HttpParams();
  if (startDate) params = params.set('startDate', startDate);
  if (endDate) params = params.set('endDate', endDate);

  return this.http.get<any>(`${this.baseUrl}/analytics`, { headers, params });
}

exportAnalyticsPdf(paramsObj: any): Observable<any> {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({
    'Content-Type': 'application/pdf',
    Authorization: `Bearer ${token}`,
  });

  let params = new HttpParams();
  if (paramsObj?.startDate) params = params.set('startDate', paramsObj.startDate);
  if (paramsObj?.endDate) params = params.set('endDate', paramsObj.endDate);

  return this.http.get<any>(`${this.baseUrl}/analytics`, { headers, params });
}


}

