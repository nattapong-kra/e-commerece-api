import { expectTypeOf } from 'vitest';
import type { Product } from './dto/product-response.dto.js';
import {
  toProduct,
  type ProductWithCategoryAndReviews,
} from './product.mapper.js';

const createdAt = new Date('2025-04-30T09:41:02.053Z');
const updatedAt = new Date('2025-05-01T10:00:00.000Z');
const reviewDate = new Date('2025-04-30T09:41:02.053Z');

function productRow(
  discountPercentage: number | null,
): ProductWithCategoryAndReviews {
  return {
    id: 1,
    title: 'Essence Mascara Lash Princess',
    description: 'Popular mascara',
    category: 'beauty',
    price: 9.99,
    discountPercentage,
    rating: 4.94,
    stock: 5,
    tags: ['beauty', 'mascara'],
    brand: 'Essence',
    sku: 'RCH45Q1A',
    weight: 2,
    width: 23.17,
    height: 14.43,
    depth: 28.01,
    warrantyInformation: '1 month warranty',
    shippingInformation: 'Ships in 1 month',
    availabilityStatus: 'Low Stock',
    returnPolicy: '30 days return policy',
    minimumOrderQuantity: 24,
    barcode: '9164035109868',
    qrCode: 'https://cdn.dummyjson.com/public/qr-code.png',
    createdAt,
    updatedAt,
    images: ['https://cdn.dummyjson.com/product-images/beauty/mascara/1.webp'],
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/mascara/thumbnail.webp',
    categoryRef: {
      slug: 'beauty',
      name: 'Beauty',
    },
    reviews: [
      {
        id: 10,
        productId: 1,
        rating: 2,
        comment: 'Very unhappy with my purchase!',
        date: reviewDate,
        reviewerName: 'Eleanor Collins',
        reviewerEmail: 'eleanor.collins@x.dummyjson.com',
      },
    ],
  };
}

describe('toProduct', () => {
  it('types category as a slug and discountPercentage as an optional number', () => {
    expectTypeOf<Product['category']>().toEqualTypeOf<string>();
    expectTypeOf<Product['discountPercentage']>().toEqualTypeOf<
      number | undefined
    >();
  });

  it('maps a product row to the Product shape', () => {
    const product = toProduct(productRow(7.17));

    expect(product).toEqual({
      id: 1,
      title: 'Essence Mascara Lash Princess',
      description: 'Popular mascara',
      category: 'beauty',
      price: 9.99,
      discountPercentage: 7.17,
      rating: 4.94,
      stock: 5,
      tags: ['beauty', 'mascara'],
      brand: 'Essence',
      sku: 'RCH45Q1A',
      weight: 2,
      dimensions: { width: 23.17, height: 14.43, depth: 28.01 },
      warrantyInformation: '1 month warranty',
      shippingInformation: 'Ships in 1 month',
      availabilityStatus: 'Low Stock',
      reviews: [
        {
          rating: 2,
          comment: 'Very unhappy with my purchase!',
          date: '2025-04-30T09:41:02.053Z',
          reviewerName: 'Eleanor Collins',
          reviewerEmail: 'eleanor.collins@x.dummyjson.com',
        },
      ],
      returnPolicy: '30 days return policy',
      minimumOrderQuantity: 24,
      meta: {
        createdAt: '2025-04-30T09:41:02.053Z',
        updatedAt: '2025-05-01T10:00:00.000Z',
        barcode: '9164035109868',
        qrCode: 'https://cdn.dummyjson.com/public/qr-code.png',
      },
      images: [
        'https://cdn.dummyjson.com/product-images/beauty/mascara/1.webp',
      ],
      thumbnail:
        'https://cdn.dummyjson.com/product-images/beauty/mascara/thumbnail.webp',
    });
    expect(Object.keys(product.reviews[0] ?? {})).toEqual([
      'rating',
      'comment',
      'date',
      'reviewerName',
      'reviewerEmail',
    ]);
    expect(typeof product.category).toBe('string');
  });

  it('omits discountPercentage when the database value is null', () => {
    const product = toProduct(productRow(null));

    expect('discountPercentage' in product).toBe(false);
    expect(JSON.stringify(product)).not.toContain('discountPercentage');
  });

  it('keeps a zero discount', () => {
    const product = toProduct(productRow(0));

    expect(product.discountPercentage).toBe(0);
  });
});
