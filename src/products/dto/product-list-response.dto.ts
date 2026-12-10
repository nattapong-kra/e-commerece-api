import type { Product } from './product-response.dto.js';

export class ProductListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
