import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs';
import { Products } from '@org/shop/data';
import { Product, PaginatedResponse, ProductFilter } from '@org/models';
import { ProductGrid, LoadingSpinner, ErrorMessage } from '@org/shop/shared-ui';

const PAGE_SIZE = 12;

const EMPTY_PAGE: PaginatedResponse<Product> = {
  items: [],
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE,
  totalPages: 0,
};

interface FilterFormValue {
  searchTerm: string;
  category: string;
  inStockOnly: boolean;
}

function toFilter(value: FilterFormValue): ProductFilter {
  const filter: ProductFilter = {};
  if (value.searchTerm) {
    filter.searchTerm = value.searchTerm;
  }
  if (value.category) {
    filter.category = value.category;
  }
  if (value.inStockOnly) {
    filter.inStock = true;
  }
  return filter;
}

@Component({
  selector: 'shop-product-list',
  imports: [ReactiveFormsModule, ProductGrid, LoadingSpinner, ErrorMessage],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly products = inject(Products);
  private readonly router = inject(Router);

  protected readonly filterForm = new FormGroup({
    searchTerm: new FormControl('', { nonNullable: true }),
    category: new FormControl('', { nonNullable: true }),
    inStockOnly: new FormControl(false, { nonNullable: true }),
  });

  private readonly reloadTrigger = signal(0);

  private readonly filter = toSignal(
    this.filterForm.valueChanges.pipe(
      map(() => toFilter(this.filterForm.getRawValue())),
    ),
    { initialValue: toFilter(this.filterForm.getRawValue()) },
  );

  protected readonly currentPage = linkedSignal<ProductFilter, number>({
    source: this.filter,
    computation: () => 1,
  });

  private readonly response = toSignal(
    toObservable(
      computed(() => ({
        filter: this.filter(),
        page: this.currentPage(),
        reload: this.reloadTrigger(),
      })),
    ).pipe(
      switchMap((query) =>
        this.products.getProducts(query.filter, query.page, PAGE_SIZE),
      ),
    ),
    { initialValue: EMPTY_PAGE },
  );

  protected readonly categories = toSignal(this.products.getCategories(), {
    initialValue: [] as string[],
  });

  protected readonly items = computed(() => this.response().items);
  protected readonly totalProducts = computed(() => this.response().total);
  protected readonly totalPages = computed(() => this.response().totalPages);
  protected readonly hasMorePages = computed(() => this.totalPages() > 1);

  protected readonly loading = this.products.loading;
  protected readonly error = this.products.error;

  protected selectProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  protected goToPreviousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
    }
  }

  protected goToNextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((page) => page + 1);
    }
  }

  protected reload(): void {
    this.reloadTrigger.update((value) => value + 1);
  }
}
