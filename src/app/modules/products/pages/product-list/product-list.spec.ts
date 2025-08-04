import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductList } from './product-list';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

describe('ProductList', () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;
  let productService: any;
  let router: any;

  const mockProducts: Product[] = [
    {
      id: 'producto-1',
      name: 'Producto de Prueba 1',
      description: 'Descripción del producto de prueba 1',
      logo: 'https://ejemplo.com/logo1.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    },
    {
      id: 'producto-2',
      name: 'Producto de Prueba 2',
      description: 'Descripción del producto de prueba 2',
      logo: 'https://ejemplo.com/logo2.png',
      date_release: '2024-02-01',
      date_revision: '2025-02-01'
    }
  ];

  beforeEach(async () => {
    const productServiceMock = {
      getAll: jest.fn(),
      delete: jest.fn()
    };

    const routerMock = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService);
    router = TestBed.inject(Router);
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debería llamar loadProducts al inicializar', () => {
      jest.spyOn(component, 'loadProducts');
      component.ngOnInit();
      expect(component.loadProducts).toHaveBeenCalled();
    });
  });

  describe('loadProducts', () => {
    it('debería cargar productos exitosamente', fakeAsync(() => {
      productService.getAll.mockReturnValue(of(mockProducts));
      
      component.loadProducts();
      tick(3000);

      expect(component.products).toEqual(mockProducts);
      expect(component.filteredProducts).toEqual(mockProducts);
      expect(component.loading).toBeFalsy();
      expect(component.error).toBeNull();
    }));

    it('debería manejar error al cargar productos', fakeAsync(() => {
      const error = { status: 500, message: 'Error del servidor' };
      productService.getAll.mockReturnValue(throwError(() => error));
      
      component.loadProducts();
      tick(3000);

      expect(component.error).toBe('Error al cargar los productos');
      expect(component.loading).toBeFalsy();
    }));
  });

  describe('onSearch', () => {
    beforeEach(() => {
      component.products = mockProducts;
      component.filteredProducts = mockProducts;
    });

    it('debería filtrar productos por nombre', () => {
      component.searchTerm = 'Producto 1';
      component.onSearch();
      
      expect(component.filteredProducts).toEqual([mockProducts[0]]);
      expect(component.currentPage).toBe(1);
    });

    it('debería retornar todos los productos cuando el término de búsqueda está vacío', () => {
      component.searchTerm = '   ';
      component.onSearch();
      
      expect(component.filteredProducts).toEqual(mockProducts);
      expect(component.currentPage).toBe(1);
    });
  });

  describe('goToCreate', () => {
    it('debería navegar a la página de crear', () => {
      component.goToCreate();
      expect(router.navigate).toHaveBeenCalledWith(['/products/create']);
    });
  });

  describe('onProductDeleted', () => {
    beforeEach(() => {
      component.products = [...mockProducts];
      component.filteredProducts = [...mockProducts];
    });

    it('debería remover producto de ambos arrays', () => {
      component.onProductDeleted('producto-1');
      
      expect(component.products).toEqual([mockProducts[1]]);
      expect(component.filteredProducts).toEqual([mockProducts[1]]);
    });
  });

  describe('goToEdit', () => {
    it('debería navegar a la página de editar', () => {
      const product = mockProducts[0];
      component.goToEdit(product);
      
      expect(router.navigate).toHaveBeenCalledWith(['/products', product.id, 'edit']);
    });
  });

  describe('confirmDelete', () => {
    beforeEach(() => {
      component.selectedProduct = mockProducts[0];
      component.products = [...mockProducts];
      component.filteredProducts = [...mockProducts];
    });

    it('debería eliminar producto exitosamente', () => {
      productService.delete.mockReturnValue(of(void 0));
      jest.spyOn(window, 'alert');
      
      component.confirmDelete();
      
      expect(productService.delete).toHaveBeenCalledWith('producto-1');
      expect(component.products).toEqual([mockProducts[1]]);
      expect(component.filteredProducts).toEqual([mockProducts[1]]);
      expect(component.selectedProduct).toBeNull();
    });
  });
}); 