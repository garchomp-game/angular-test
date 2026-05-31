import { Routes } from '@angular/router';
import { ProductList } from './product-list/product-list';

export const featureProductsRoutes: Routes = [
  {
    path: '',
    component: ProductList,
  },
];
