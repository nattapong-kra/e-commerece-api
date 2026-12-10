import { ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';

export class ProductDimensions {
  width: number;
  height: number;
  depth: number;
}

export class ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export class ProductMeta {
  createdAt: string;
  updatedAt: string;
  barcode: string;
  qrCode: string;
}

@ApiSchema({ name: 'ProductResponseDto' })
export class Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  @ApiPropertyOptional()
  discountPercentage?: number;
  rating: number;
  stock: number;
  tags: string[];
  brand: string;
  sku: string;
  weight: number;
  dimensions: ProductDimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: ProductReview[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: ProductMeta;
  images: string[];
  thumbnail: string;
}
