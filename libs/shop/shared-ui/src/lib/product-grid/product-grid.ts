import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Product } from '@org/models';
import { ProductCard } from '../product-card/product-card';

@Component({
  selector: 'shop-product-grid',
  imports: [ProductCard],
  templateUrl: './product-grid.html',
  styleUrl: './product-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGrid {
  readonly products = input.required<Product[]>();
  readonly productSelect = output<Product>();
}
