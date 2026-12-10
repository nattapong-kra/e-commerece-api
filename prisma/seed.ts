import 'dotenv/config';
import { faker } from '@faker-js/faker';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import type { ProductCreateManyInput } from '../src/generated/prisma/models/Product.js';
import type { ReviewCreateManyInput } from '../src/generated/prisma/models/Review.js';

const SEED = 20260913;
const REF_DATE = '2026-09-13T00:00:00.000Z';

const CATEGORIES: Array<[slug: string, name: string]> = [
  ['beauty', 'Beauty'],
  ['fragrances', 'Fragrances'],
  ['furniture', 'Furniture'],
  ['groceries', 'Groceries'],
  ['home-decoration', 'Home Decoration'],
  ['kitchen-accessories', 'Kitchen Accessories'],
  ['laptops', 'Laptops'],
  ['mens-shirts', "Men's Shirts"],
  ['mens-shoes', "Men's Shoes"],
  ['mens-watches', "Men's Watches"],
  ['mobile-accessories', 'Mobile Accessories'],
  ['motorcycle', 'Motorcycle'],
  ['skin-care', 'Skin Care'],
  ['smartphones', 'Smartphones'],
  ['sports-accessories', 'Sports Accessories'],
  ['sunglasses', 'Sunglasses'],
  ['tablets', 'Tablets'],
  ['tops', 'Tops'],
  ['vehicle', 'Vehicle'],
  ['womens-bags', "Women's Bags"],
  ['womens-dresses', "Women's Dresses"],
  ['womens-jewellery', "Women's Jewellery"],
  ['womens-shoes', "Women's Shoes"],
  ['womens-watches', "Women's Watches"],
];

const COUNT_OVERRIDES: Record<string, number> = { beauty: 5, groceries: 27 };
const DEFAULT_COUNT = 8;

const WARRANTIES: readonly string[] = [
  'No warranty',
  '1 month warranty',
  '3 months warranty',
  '6 months warranty',
  '1 year warranty',
  '2 year warranty',
  'Lifetime warranty',
];

const SHIPPING: readonly string[] = [
  'Ships overnight',
  'Ships in 1-2 business days',
  'Ships in 3-5 business days',
  'Ships in 1 week',
  'Ships in 2 weeks',
];

const AVAILABILITY: readonly string[] = ['In Stock', 'Low Stock', 'Out of Stock'];

const RETURN_POLICIES: readonly string[] = [
  '30 days return policy',
  '7 days return policy',
  '14 days return policy',
  '60 days return policy',
  '90 days return policy',
];

const FIRST_PRODUCT = {
  id: 1,
  title: 'Velvet Matte Lipstick',
  description:
    'Long-wearing matte lipstick with a lightweight, non-drying formula in a true-red shade.',
  category: 'beauty',
  price: 9.99,
  discountPercentage: 10.48,
  rating: 4.6,
  stock: 42,
  tags: ['beauty', 'lipstick'],
  brand: 'Lumina',
  sku: 'BEA-LUM-001',
  weight: 2,
  width: 3.2,
  height: 9.5,
  depth: 3.2,
  warrantyInformation: 'No warranty',
  shippingInformation: 'Ships in 1-2 business days',
  availabilityStatus: 'In Stock',
  returnPolicy: '30 days return policy',
  minimumOrderQuantity: 1,
  barcode: '8901234567891',
  qrCode: 'https://picsum.photos/seed/product-1-qr/200/200',
  thumbnail: 'https://picsum.photos/seed/product-1-thumb/300/300',
  images: [
    'https://picsum.photos/seed/product-1-a/600/600',
    'https://picsum.photos/seed/product-1-b/600/600',
  ],
  createdAt: new Date('2026-01-15T08:00:00.000Z'),
  updatedAt: new Date('2026-08-20T11:30:00.000Z'),
} satisfies ProductCreateManyInput;

const FIRST_REVIEWS: readonly ReviewCreateManyInput[] = [
  {
    id: 1,
    rating: 5,
    comment: 'Stays on all day, love the finish.',
    date: new Date('2026-06-02T10:15:00.000Z'),
    reviewerName: 'Aom Suksawat',
    reviewerEmail: 'aom.suksawat@example.com',
    productId: 1,
  },
  {
    id: 2,
    rating: 4,
    comment: 'Great color but a bit drying on my lips.',
    date: new Date('2026-06-10T14:30:00.000Z'),
    reviewerName: 'Beth Carter',
    reviewerEmail: 'beth.carter@example.com',
    productId: 1,
  },
  {
    id: 3,
    rating: 5,
    comment: 'Repurchased three times already.',
    date: new Date('2026-06-18T09:05:00.000Z'),
    reviewerName: 'Nok Chaiyaporn',
    reviewerEmail: 'nok.chaiyaporn@example.com',
    productId: 1,
  },
];

interface Catalog {
  products: ProductCreateManyInput[];
  reviews: ReviewCreateManyInput[];
}

function productCount(slug: string): number {
  const override = COUNT_OVERRIDES[slug];
  if (override === undefined) {
    return DEFAULT_COUNT;
  }
  return override;
}

function capitalize(word: string): string {
  if (word.length === 0) {
    return word;
  }
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

function money(min: number, max: number): number {
  const cents = faker.number.int({
    min: Math.round(min * 100),
    max: Math.round(max * 100),
  });
  return cents / 100;
}

function picsum(width: number, height: number): string {
  const seed = faker.string.alphanumeric({ length: 16, casing: 'lower' });
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

function nextTitle(slug: string, used: Set<string>): string {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const title =
      slug === 'groceries'
        ? `${capitalize(faker.food.adjective())} ${faker.food.dish()}`
        : faker.commerce.productName();
    if (!used.has(title)) {
      used.add(title);
      return title;
    }
  }
  throw new Error(`Could not generate a unique product title for category slug: ${slug}`);
}

function discountPercentage(): number | null {
  const bucket = faker.number.int({ min: 1, max: 3 });
  if (bucket === 1) {
    return null;
  }
  return money(1, 25);
}

function productImages(): string[] {
  const count = faker.number.int({ min: 1, max: 4 });
  const images: string[] = [];
  for (let index = 0; index < count; index += 1) {
    images.push(picsum(600, 600));
  }
  return images;
}

function pastPair(): { createdAt: Date; updatedAt: Date } {
  const refDate = new Date(REF_DATE);
  const createdAt = faker.date.past({ years: 2, refDate });
  const updatedAt = faker.date.between({ from: createdAt, to: refDate });
  return { createdAt, updatedAt };
}

function reviewDate(createdAt: Date, updatedAt: Date): Date {
  if (updatedAt.getTime() <= createdAt.getTime()) {
    return new Date(createdAt.getTime());
  }
  return faker.date.between({ from: createdAt, to: updatedAt });
}

function randomProduct(id: number, slug: string, title: string): ProductCreateManyInput {
  const description =
    slug === 'groceries' ? faker.food.description() : faker.commerce.productDescription();
  const { createdAt, updatedAt } = pastPair();
  const noun = faker.word.noun().split(' ')[0] ?? 'item';

  return {
    id,
    title,
    description,
    category: slug,
    price: money(4, 1999),
    discountPercentage: discountPercentage(),
    rating: money(2.5, 5),
    stock: faker.number.int({ min: 0, max: 100 }),
    tags: [slug, noun],
    brand: faker.company.name(),
    sku: faker.string.alpha({ length: 8, casing: 'upper' }),
    weight: money(0.2, 30),
    width: money(1, 80),
    height: money(1, 80),
    depth: money(1, 80),
    warrantyInformation: faker.helpers.arrayElement(WARRANTIES),
    shippingInformation: faker.helpers.arrayElement(SHIPPING),
    availabilityStatus: faker.helpers.arrayElement(AVAILABILITY),
    returnPolicy: faker.helpers.arrayElement(RETURN_POLICIES),
    minimumOrderQuantity: faker.number.int({ min: 1, max: 5 }),
    barcode: faker.string.numeric({ length: 13, allowLeadingZeros: true }),
    qrCode: picsum(200, 200),
    thumbnail: picsum(300, 300),
    images: productImages(),
    createdAt,
    updatedAt,
  };
}

function randomReviews(
  product: ProductCreateManyInput,
  startId: number,
): ReviewCreateManyInput[] {
  const reviews: ReviewCreateManyInput[] = [];
  for (let offset = 0; offset < 3; offset += 1) {
    reviews.push({
      id: startId + offset,
      rating: faker.number.int({ min: 1, max: 5 }),
      comment: faker.lorem.sentence(),
      date: reviewDate(new Date(product.createdAt), new Date(product.updatedAt)),
      reviewerName: faker.person.fullName(),
      reviewerEmail: faker.internet.exampleEmail(),
      productId: product.id,
    });
  }
  return reviews;
}

function buildCatalog(): Catalog {
  faker.seed(SEED);
  faker.setDefaultRefDate(REF_DATE);

  const products: ProductCreateManyInput[] = [];
  const reviews: ReviewCreateManyInput[] = [];
  let nextId = 1;
  let nextReviewId = 1;

  for (const [slug] of CATEGORIES) {
    const usedTitles = new Set<string>();
    const count = productCount(slug);
    for (let index = 0; index < count; index += 1) {
      const id = nextId;
      nextId += 1;
      if (id === 1) {
        products.push(FIRST_PRODUCT);
        for (const review of FIRST_REVIEWS) {
          reviews.push(review);
          nextReviewId += 1;
        }
        usedTitles.add(FIRST_PRODUCT.title);
        continue;
      }
      const product = randomProduct(id, slug, nextTitle(slug, usedTitles));
      products.push(product);
      const productReviews = randomReviews(product, nextReviewId);
      for (const review of productReviews) {
        reviews.push(review);
      }
      nextReviewId += productReviews.length;
    }
  }

  return { products, reviews };
}

async function replaceCatalog(catalog: Catalog): Promise<void> {
  const databaseUrl = process.env['DATABASE_URL'];
  if (databaseUrl === undefined || databaseUrl.length === 0) {
    throw new Error('DATABASE_URL is not set');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    await prisma.$transaction(async (tx) => {
      await tx.orderItem.deleteMany();
      await tx.order.deleteMany();
      await tx.review.deleteMany();
      await tx.product.deleteMany();
      await tx.category.deleteMany();
      await tx.category.createMany({
        data: CATEGORIES.map(([slug, name]) => ({ slug, name })),
      });

      const stored = await tx.category.findMany({ select: { slug: true } });
      const knownSlugs = new Set(stored.map((category) => category.slug));
      for (const product of catalog.products) {
        if (!knownSlugs.has(product.category)) {
          throw new Error(`Category slug "${product.category}" was not found`);
        }
      }

      await tx.product.createMany({ data: catalog.products });
      await tx.review.createMany({ data: catalog.reviews });
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function main(): Promise<void> {
  const catalog = buildCatalog();
  if (
    CATEGORIES.length !== 24 ||
    catalog.products.length !== 208 ||
    catalog.reviews.length !== 624
  ) {
    throw new Error(
      `Unexpected catalog size: ${CATEGORIES.length} categories, ${catalog.products.length} products, ${catalog.reviews.length} reviews`,
    );
  }
  await replaceCatalog(catalog);
  console.log(
    `Seeded ${CATEGORIES.length} categories, ${catalog.products.length} products, ${catalog.reviews.length} reviews`,
  );
}

await main();
