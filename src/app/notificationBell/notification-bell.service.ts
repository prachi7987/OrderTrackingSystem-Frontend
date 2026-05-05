import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';


export interface NotificationBell {
  id: number;
  message: string;
  type: string;
  userId?: number;
  productId?: number;
  orderId?: number;
  read: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationBellService {

private api = 'http://localhost:8080/api/notifications';

  constructor(private http: HttpClient) {}

  getUserNotifications(userId: number): Observable<NotificationBell[]> {
    return this.http.get<NotificationBell[]>(`${this.api}/user/${userId}`);
  }

  getAdminNotifications(): Observable<NotificationBell[]> {
    return this.http.get<NotificationBell[]>(`${this.api}/admin`);
  }

  markAllRead(userId: number): Observable<any> {
    return this.http.post(`${this.api}/mark-all-read?userId=${userId}`, {});
  }

}
