import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, of, switchMap } from 'rxjs';
import { Products } from '@org/shop/data';
import { LoadingSpinner, ErrorMessage } from '@org/shop/shared-ui';

const TOTAL_STARS = 5;
const HALF_STAR_THRESHOLD = 0.5;

function buildStars(rating: number): boolean[] {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= HALF_STAR_THRESHOLD;
  return Array.from(
    { length: TOTAL_STARS },
    (_, index) => index < fullStars || (index === fullStars && hasHalfStar),
  );
}

@Component({
  selector: 'shop-product-detail',
  imports: [
    CurrencyPipe,
    NgOptimizedImage,
    RouterLink,
    LoadingSpinner,
    ErrorMessage,
  ],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly products = inject(Products);

  private readonly productId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { requireSync: true },
  );

  protected readonly product = toSignal(
    toObservable(this.productId).pipe(
      switchMap((id) => (id ? this.products.getProductById(id) : of(null))),
    ),
    { initialValue: null },
  );

  protected readonly loading = this.products.loading;
  protected readonly error = this.products.error;

  protected readonly stars = computed(() => {
    const product = this.product();
    return product ? buildStars(product.rating) : [];
  });

  protected addToCart(): void {
    console.log('Adding to cart:', this.product()?.id);
  }

  protected addToWishlist(): void {
    console.log('Adding to wishlist:', this.product()?.id);
  }
}
