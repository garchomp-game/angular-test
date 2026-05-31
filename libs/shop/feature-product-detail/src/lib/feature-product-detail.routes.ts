import { Route } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail';

export const featureProductDetailRoutes: Route[] = [
  {
    path: ':id',
    component: ProductDetail,
  },
];
