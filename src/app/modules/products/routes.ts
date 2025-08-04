import { Routes } from '@angular/router';
import { ProductList } from './pages/product-list/product-list';
import { ProductCreate } from './pages/product-create/product-create';

export const productsRoutes: Routes = [
  { path: '', component: ProductList },
  { path: 'create', component: ProductCreate },
  { path: ':id/edit', component: ProductCreate },
];
