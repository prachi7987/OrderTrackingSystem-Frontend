import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, Subject } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface Notification {
  id: number;
  message: string;
  type: string;
  userId?: number;
  read?: boolean;
  createdAt?: string;
  productId:number
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  markNotificationRead(id: any, userId: number) {
    throw new Error('Method not implemented.');
  }

  private apiUrl = 'http://localhost:8080/api/notifications';
  private stompClient!: Client;
  private notifications$ = new Subject<Notification>();

  constructor(private http: HttpClient) {
    this.connectWebSocket();
  }

  // WebSocket
  private connectWebSocket() {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000
    });

    this.stompClient.onConnect = () => {
      this.stompClient.subscribe('/topic/notifications', (msg: IMessage) => {
        if (msg.body) {
          const notif: Notification = JSON.parse(msg.body);
          this.notifications$.next(notif);
        }
      });
    };

    this.stompClient.activate();
  }

  // Observable for components
  getNotificationsStream(): Observable<Notification> {
    return this.notifications$.asObservable();
  }

  // Fetch from DB
  fetchUserNotifications(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/user/${userId}`);
  }

  fetchGlobalNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/global`);
  }

  // Send notification
  sendNotification(message: string, type: string, userId?: number): Observable<Notification> {
    return this.http.post<Notification>(`${this.apiUrl}/send`, { message, type, userId });
  }

  markAllReadOnServer(userId: number) {
  const token = localStorage.getItem("auth_token");
  if (!token) return of(''); 

  const headers = { Authorization: `Bearer ${token}` };

  return this.http.post(`${this.apiUrl}/mark-all-read?userId=${userId}`, {}, { headers,  responseType: 'text' });
}

}
