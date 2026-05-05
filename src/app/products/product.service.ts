import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = "http://localhost:8080/api/products";

  categories: string[] = ['Electronics', 'Fashion', 'Beauty', 'Home & Furniture', 'Grocery'];

  constructor(private http: HttpClient) {}

  getCategories(): string[] {
    return this.categories;
  }

  create(product: any, file: File | null) {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }));
    if (file) {
      formData.append('imageFile', file);
    }

    return this.http.post(this.apiUrl + "/add", formData, { headers });
  }
  allProducts(page: number = 0, size: number = 100, category?: string) {
  const token = localStorage.getItem('auth_token');
  let headers = new HttpHeaders();

  if (token) {
    headers = headers.set("Authorization", `Bearer ${token}`);
  }

  const params = new HttpParams()
    .set("page", page.toString())
    .set("size", size.toString());

  return this.http.get(`${this.apiUrl}/admin`, { headers, params });
}

 allProductsForCustomer(page: number = 0, size: number = 5,category?: string) {
      const token = localStorage.getItem('auth_token');
      let headers = new HttpHeaders();

      if (token) {
        headers = headers.set("Authorization", `Bearer ${token}`);
      }

    const params = new HttpParams().set("page", page.toString()).set("size", size.toString());
    return this.http.get(`${this.apiUrl}/customer`, { headers, params });
  }


  allProductsWithFilters(
    nameFilter?: string,
    minPrice?: number,
    maxPrice?: number,
    page: number = 0,
    size: number = 10,
     category?: string
  ) {
    // const token = localStorage.getItem("auth_token");
    // const headers = new HttpHeaders({
    //   Authorization : `Bearer ${token}`,
    // });

    let params = new HttpParams()
      .set("page", page.toString())
      .set("size", size.toString());

    if (nameFilter) {
      params = params.set("nameFilter", nameFilter);
    }
    if (minPrice !== undefined) {
       minPrice = minPrice < 1 ? 1 : minPrice;
      params = params.set("minPrice", minPrice.toString());
    }
    if (maxPrice !== undefined) {
      maxPrice = maxPrice < 1 ? 1 : maxPrice;
      params = params.set("maxPrice", maxPrice.toString());
    }
    return this.http.get(`${this.apiUrl}/admin`, { params });
  }

  getById(id: number) {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization : `Bearer ${token}`,
    });
    return this.http.get(`${this.apiUrl}/${id}`, { headers });
  }

  update(id: number, product: any, file?: File) {
   const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }));

    if (file) {
      formData.append("imageFile", file);
    }

    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    
    return this.http.put(`${this.apiUrl}/update/${id}`, formData, { headers });
  }

  delete(id: number) {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization : `Bearer ${token}`,
    });
    return this.http.delete(`${this.apiUrl}/${id}`, { headers });
  }

  toggleStatus(id: number, active: boolean) {
  const token = localStorage.getItem('auth_token');
  const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

  return this.http.put(`${this.apiUrl}/status/${id}?active=${active}`, {}, { headers }
    );
  }

  getProductsByCategory(category: string): Observable<Product[]> {
  // const token = localStorage.getItem('auth_token');
  // const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
  return this.http.get<Product[]>(`${this.apiUrl}/category/${category}`);
}

searchProductsByCategory(category: string, keyword: string): Observable<Product[]> {
  // const token = localStorage.getItem('auth_token');
  // const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
  return this.http.get<Product[]>(`${this.apiUrl}/category/${category}/search?keyword=${keyword}`);
}

}
