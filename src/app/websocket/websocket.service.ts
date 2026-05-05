// src/app/services/websocket.service.ts
import { Injectable } from '@angular/core';
import { Client, IMessage, Message } from '@stomp/stompjs';
import { Subject, Observable } from 'rxjs';
import SockJS from 'sockjs-client';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private stompClient: Client;

  private orderUpdates$ = new Subject<any>();   // Order status notifications
  private adminUpdates$ = new Subject<any>();   // Admin notifications
  private lowStock$ = new Subject<any>();       // Low stock notifications
  private userBlock$ = new Subject<any>();      // Blocked-user notifications
   private productUpdates$ = new Subject<any>();

  constructor() {
    this.stompClient = new Client({
      debug: (str: string) => console.log(str),
      reconnectDelay: 50,
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
    });

    this.stompClient.onConnect = () => {
      console.log('✅ Connected to WebSocket');

      // ✅ Subscribe to order status notifications (for customers)
      this.stompClient.subscribe('/topic/orders', (msg: IMessage) => {
        if (msg.body) {
          try {
            const data = JSON.parse(msg.body);
            this.orderUpdates$.next(data);
            console.log('Order update received:', data);

            if (data.type === 'LOW_STOCK') {
              this.lowStock$.next(data);
            }
          } catch (e) {
            console.error('WebSocket parse error:', e);
          }
        }
      });

      // ✅ Subscribe to admin notifications
      this.stompClient.subscribe('/topic/admin', (msg: IMessage) => {
        if (msg.body) {
          try {
            const data = JSON.parse(msg.body);
            this.adminUpdates$.next(data);
            console.log('Admin notification received:', data);
          } catch (e) {
            console.error('WebSocket parse error:', e);
          }
        }
      });
      this.stompClient.subscribe('/topic/user-block', (msg: IMessage) => {
        if (msg.body) {
          try {
            const data = JSON.parse(msg.body);
            this.userBlock$.next(data);
            console.log('User block event received:', data);
          } catch (e) {
            console.error('WebSocket parse error:', e);
          }
        }
      });
      this.stompClient.subscribe('/topic/products', (msg: IMessage) => {
        if (msg.body) {
          try {
            const data = JSON.parse(msg.body);
            this.productUpdates$.next(data);
            console.log('🆕 Product update received:', data);
          } catch (e) {
            console.error('WebSocket parse error:', e);
          }
        }
      });
    };

    this.stompClient.onStompError = (frame) => {
      console.error('❌ STOMP Error:', frame.headers['message'], frame.body);
    };

    this.stompClient.activate();
  }
  // Observable for components
  getOrderUpdates(): Observable<any> {
    return this.orderUpdates$.asObservable();
  }

  getAdminUpdates(): Observable<any> {
    return this.adminUpdates$.asObservable();
  }

  getLowStockMessages(): Observable<any> {
    return this.lowStock$.asObservable();
  }

  getUserBlockMessages(): Observable<any> {
    return this.userBlock$.asObservable();
  }

  getProductUpdates(): Observable<any> {
    return this.productUpdates$.asObservable();
  }

  // Optional: send a message
  sendMessage(destination: string, payload: any) {
    if (this.stompClient.connected) {
      this.stompClient.publish({
        destination,
        body: JSON.stringify(payload),
      });
    } else {
      console.warn('⚠️ Cannot send message. STOMP client not connected yet.');
    }
  }

  disconnect() {
    if (this.stompClient.connected) {
      this.stompClient.deactivate();
      console.log('🔌 WebSocket disconnected');
    }
  }
}
