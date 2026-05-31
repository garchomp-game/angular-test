import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import {
  Product,
  ApiResponse,
  PaginatedResponse,
  ProductFilter,
} from '@org/models';

const API_URL = 'http://localhost:3333/api';
const DEFAULT_PAGE_SIZE = 12;

@Injectable({
  providedIn: 'root',
})
export class Products {
  private readonly http = inject(HttpClient);

  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  getProducts(
    filter?: ProductFilter,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
  ): Observable<PaginatedResponse<Product>> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    const params = this.buildProductParams(filter, page, pageSize);

    return this.http
      .get<ApiResponse<PaginatedResponse<Product>>>(`${API_URL}/products`, {
        params,
      })
      .pipe(
        map((response) => {
          this.loadingSignal.set(false);
          if (!response.success) {
            throw new Error(response.error || 'Failed to load products');
          }
          return response.data;
        }),
        catchError((error) => {
          this.handleError(error, 'An error occurred while loading products');
          return of({
            items: [],
            total: 0,
            page: 1,
            pageSize: DEFAULT_PAGE_SIZE,
            totalPages: 0,
          });
        }),
      );
  }

  getProductById(id: string): Observable<Product | null> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http
      .get<ApiResponse<Product>>(`${API_URL}/products/${id}`)
      .pipe(
        map((response) => {
          this.loadingSignal.set(false);
          if (!response.success) {
            throw new Error(response.error || 'Failed to load product');
          }
          return response.data;
        }),
        catchError((error) => {
          this.handleError(
            error,
            'An error occurred while loading the product',
          );
          return of(null);
        }),
      );
  }

  getCategories(): Observable<string[]> {
    return this.http
      .get<ApiResponse<string[]>>(`${API_URL}/products-metadata/categories`)
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Failed to load categories');
          }
          return response.data;
        }),
        catchError(() => of([])),
      );
  }

  getPriceRange(): Observable<{ min: number; max: number }> {
    return this.http
      .get<
        ApiResponse<{ min: number; max: number }>
      >(`${API_URL}/products-metadata/price-range`)
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Failed to load price range');
          }
          return response.data;
        }),
        catchError(() => of({ min: 0, max: 1000 })),
      );
  }

  private buildProductParams(
    filter: ProductFilter | undefined,
    page: number,
    pageSize: number,
  ): HttpParams {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (!filter) {
      return params;
    }

    if (filter.category) {
      params = params.set('category', filter.category);
    }
    if (filter.minPrice !== undefined) {
      params = params.set('minPrice', filter.minPrice.toString());
    }
    if (filter.maxPrice !== undefined) {
      params = params.set('maxPrice', filter.maxPrice.toString());
    }
    if (filter.inStock !== undefined) {
      params = params.set('inStock', filter.inStock.toString());
    }
    if (filter.searchTerm) {
      params = params.set('searchTerm', filter.searchTerm);
    }

    return params;
  }

  private handleError(error: unknown, fallbackMessage: string): void {
    this.loadingSignal.set(false);
    const message = error instanceof Error ? error.message : fallbackMessage;
    this.errorSignal.set(message);
  }
}
