import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';
import { Observable, map, catchError, of } from 'rxjs';

interface ApiResponse {
  data: Product[];
}

interface CreateProductResponse {
  data: Product;
}

interface SingleProductResponse {
  data: Product;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly baseUrl = '/api/bp/products';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<ApiResponse>(this.baseUrl).pipe(
      map(response => response.data)
    );
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  create(product: Omit<Product, 'createdAt' | 'updatedAt'>): Observable<Product> {
    return this.http.post<CreateProductResponse>(this.baseUrl, product).pipe(
      map(response => response.data)
    );
  }

  update(id: string, product: Omit<Product, 'createdAt' | 'updatedAt'>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, product);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  verifyIdExists(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/verification/${id}`);
  }
}
