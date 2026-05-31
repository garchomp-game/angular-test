import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { Product } from '@org/models';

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
  selector: 'shop-product-card',
  imports: [CurrencyPipe, NgOptimizedImage],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly productClick = output<Product>();

  protected readonly isOutOfStock = computed(() => !this.product().inStock);
  protected readonly stars = computed(() => buildStars(this.product().rating));
}
