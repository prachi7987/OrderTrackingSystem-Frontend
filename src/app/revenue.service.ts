// src/app/services/revenue.service.ts
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface RevenueRequest {
  startDate?: string;
  endDate?: string;
  months?: number;
}

export interface RevenueResponse {
  index: number;
  month: string;
  date: string;
  totalRevenue: number;
}

@Injectable({ providedIn: 'root' })
export class RevenueService {
  private baseUrl = 'http://localhost:8080/api/analytics';

  constructor(private http: HttpClient) {}

  getMonthlyRevenue(months: number): Observable<RevenueResponse[]> {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

  const params = new HttpParams().set('months', months.toString());

  return this.http.get<RevenueResponse[]>(`${this.baseUrl}/revenue`, { headers, params });
}

}
