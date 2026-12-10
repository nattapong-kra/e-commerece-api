import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readAppUrl, toPublicCategories } from './products.service.js';

describe('readAppUrl', () => {
  it('returns the trimmed APP_URL without a trailing slash', () => {
    const config = new ConfigService({
      APP_URL: 'http://shop.test/',
    });

    expect(readAppUrl(config)).toBe('http://shop.test');
  });

  it('throws 500 when APP_URL is missing', () => {
    const config = new ConfigService({});
    config.skipProcessEnv = true;

    expect(() => readAppUrl(config)).toThrow(InternalServerErrorException);
    try {
      readAppUrl(config);
    } catch (error) {
      expect(error).toBeInstanceOf(InternalServerErrorException);
      expect(JSON.stringify(error)).not.toContain('undefined');
    }
  });

  it('throws 500 when APP_URL is empty', () => {
    const config = new ConfigService({ APP_URL: '   ' });

    expect(() => readAppUrl(config)).toThrow(InternalServerErrorException);
  });
});

describe('toPublicCategories', () => {
  it('keeps seed order and only slug, name, and url', () => {
    const categories = toPublicCategories('http://localhost:3000', [
      { slug: 'beauty', name: 'Beauty' },
      { slug: 'fragrances', name: 'Fragrances' },
      { slug: 'furniture', name: 'Furniture' },
    ]);

    expect(categories.map((category) => category.slug)).toEqual([
      'beauty',
      'fragrances',
      'furniture',
    ]);
    expect(Object.keys(categories[0] ?? {})).toEqual(['slug', 'name', 'url']);
    expect(categories[0]).toEqual({
      slug: 'beauty',
      name: 'Beauty',
      url: 'http://localhost:3000/products/category/beauty',
    });
  });
});
