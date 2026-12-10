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