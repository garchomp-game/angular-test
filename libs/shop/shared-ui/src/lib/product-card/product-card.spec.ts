import { TestBed } from '@angular/core/testing';
import { Product } from '@org/models';
import { ProductCard } from './product-card';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A product for testing',
  price: 42,
  category: 'Test',
  imageUrl: 'https://example.com/test.jpg',
  inStock: true,
  rating: 4,
  reviewCount: 10,
};

describe('ProductCard', () => {
  it('should create', async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', mockProduct);

    expect(fixture.componentInstance).toBeTruthy();
  });
});
