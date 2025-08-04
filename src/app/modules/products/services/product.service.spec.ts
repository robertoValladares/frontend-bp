import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const mockProduct: Product = {
    id: 'prueba-123',
    name: 'Producto de Prueba',
    description: 'Descripción del producto de prueba',
    logo: 'https://ejemplo.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  const mockProductData = {
    id: 'prueba-123',
    name: 'Producto de Prueba',
    description: 'Descripción del producto de prueba',
    logo: 'https://ejemplo.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll', () => {
    it('debería retornar todos los productos', () => {
      const mockResponse = { data: [mockProduct] };

      service.getAll().subscribe(products => {
        expect(products).toEqual([mockProduct]);
      });

      const req = httpMock.expectOne('/api/bp/products');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getById', () => {
    it('debería retornar un producto por id', () => {
      service.getById('prueba-123').subscribe(product => {
        expect(product).toEqual(mockProduct);
      });

      const req = httpMock.expectOne('/api/bp/products/prueba-123');
      expect(req.request.method).toBe('GET');
      req.flush(mockProduct);
    });
  });

  describe('create', () => {
    it('debería crear un nuevo producto', () => {
      const mockResponse = { data: mockProduct };

      service.create(mockProductData).subscribe(product => {
        expect(product).toEqual(mockProduct);
      });

      const req = httpMock.expectOne('/api/bp/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockProductData);
      req.flush(mockResponse);
    });
  });

  describe('update', () => {
    it('debería actualizar un producto existente', () => {
      service.update('prueba-123', mockProductData).subscribe(product => {
        expect(product).toEqual(mockProduct);
      });

      const req = httpMock.expectOne('/api/bp/products/prueba-123');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockProductData);
      req.flush(mockProduct);
    });
  });

  describe('delete', () => {
    it('debería eliminar un producto', () => {
      service.delete('prueba-123').subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne('/api/bp/products/prueba-123');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('verifyIdExists', () => {
    it('debería retornar true cuando el id existe', () => {
      service.verifyIdExists('id-existente').subscribe(exists => {
        expect(exists).toBe(true);
      });

      const req = httpMock.expectOne('/api/bp/products/verification/id-existente');
      expect(req.request.method).toBe('GET');
      req.flush(true);
    });

    it('debería retornar false cuando el id no existe', () => {
      service.verifyIdExists('id-nuevo').subscribe(exists => {
        expect(exists).toBe(false);
      });

      const req = httpMock.expectOne('/api/bp/products/verification/id-nuevo');
      expect(req.request.method).toBe('GET');
      req.flush(false);
    });
  });
});
