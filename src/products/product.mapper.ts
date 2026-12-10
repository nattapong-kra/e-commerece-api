import type { ProductGetPayload } from '../generated/prisma/models/Product.js';
import type { Product } from './dto/product-response.dto.js';

export type ProductWithCategoryAndReviews = ProductGetPayload<{
  include: {
    categoryRef: true;
    reviews: true;
  };
}>;

export function toProduct(row: ProductWithCategoryAndReviews): Product {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    price: row.price,
    ...(row.discountPercentage === null
      ? {}
      : { discountPercentage: row.discountPercentage }),
    rating: row.rating,
    stock: row.stock,
    tags: row.tags,
    brand: row.brand,
    sku: row.sku,
    weight: row.weight,
    dimensions: {
      width: row.width,
      height: row.height,
      depth: row.depth,
    },
    warrantyInformation: row.warrantyInformation,
    shippingInformation: row.shippingInformation,
    availabilityStatus: row.availabilityStatus,
    reviews: row.reviews.map((review) => ({
      rating: review.rating,
      comment: review.comment,
      date: review.date.toISOString(),
      reviewerName: review.reviewerName,
      reviewerEmail: review.reviewerEmail,
    })),
    returnPolicy: row.returnPolicy,
    minimumOrderQuantity: row.minimumOrderQuantity,
    meta: {
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      barcode: row.barcode,
      qrCode: row.qrCode,
    },
    images: row.images,
    thumbnail: row.thumbnail,
  };
}
