import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductCreate } from './product-create';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

describe('ProductCreate', () => {
  let component: ProductCreate;
  let fixture: ComponentFixture<ProductCreate>;
  let productService: any;
  let router: any;
  let route: any;

  const mockProduct: Product = {
    id: 'producto-prueba',
    name: 'Producto de Prueba',
    description: 'Descripción del producto de prueba',
    logo: 'https://ejemplo.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  const mockProductData = {
    id: 'producto-prueba',
    name: 'Producto de Prueba',
    description: 'Descripción del producto de prueba',
    logo: 'https://ejemplo.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(async () => {
    const productServiceMock = {
      getById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      verifyIdExists: jest.fn()
    };

    const routerMock = {
      navigate: jest.fn()
    };

    const routeMock = {
      params: of({ id: 'producto-prueba' })
    };

    await TestBed.configureTestingModule({
      imports: [ProductCreate, ReactiveFormsModule],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCreate);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService);
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debería inicializar formulario y verificar modo edición', () => {
      jest.spyOn(component as any, 'initForm');
      jest.spyOn(component as any, 'checkEditMode');
      
      component.ngOnInit();
      
      expect(component['initForm']).toHaveBeenCalled();
      expect(component['checkEditMode']).toHaveBeenCalled();
    });
  });

  describe('initForm', () => {
    beforeEach(() => {
      component['initForm']();
    });

    it('debería inicializar formulario con todos los campos requeridos', () => {
      expect(component.productForm).toBeDefined();
      expect(component.productForm.get('id')).toBeDefined();
      expect(component.productForm.get('name')).toBeDefined();
      expect(component.productForm.get('description')).toBeDefined();
      expect(component.productForm.get('logo')).toBeDefined();
      expect(component.productForm.get('date_release')).toBeDefined();
      expect(component.productForm.get('date_revision')).toBeDefined();
    });

    it('debería calcular automáticamente la fecha de reestructuración un año después', fakeAsync(() => {
      const releaseControl = component.productForm.get('date_release');
      const revisionControl = component.productForm.get('date_revision');
      
      releaseControl?.setValue('2024-06-15');
      tick();
      
      expect(revisionControl?.value).toBe('2025-06-15');
    }));

    it('debería limpiar la fecha de reestructuración cuando se borra la fecha de liberación', fakeAsync(() => {
      const releaseControl = component.productForm.get('date_release');
      const revisionControl = component.productForm.get('date_revision');
      
      releaseControl?.setValue('2024-06-15');
      tick();
      expect(revisionControl?.value).toBe('2025-06-15');
      
      releaseControl?.setValue('');
      tick();
      expect(revisionControl?.value).toBe('');
    }));
  });

  describe('urlValidator', () => {
    it('debería retornar null para URL válida', () => {
      const control = { value: 'https://ejemplo.com' };
      const result = component['urlValidator'](control as any);
      expect(result).toBeNull();
    });

    it('debería retornar error para URL inválida', () => {
      const control = { value: 'url-invalida' };
      const result = component['urlValidator'](control as any);
      expect(result).toEqual({ invalidUrl: true });
    });
  });

  describe('futureDateValidator', () => {
    it('debería retornar null para fecha futura', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const control = { value: tomorrow.toISOString().split('T')[0] };
      const result = component['futureDateValidator'](control as any);
      expect(result).toBeNull();
    });

    it('debería retornar error para fecha pasada', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const control = { value: yesterday.toISOString().split('T')[0] };
      const result = component['futureDateValidator'](control as any);
      expect(result).toEqual({ pastDate: true });
    });

    it('debería retornar null para fecha de hoy', () => {
      const today = new Date().toISOString().split('T')[0];
      const control = { value: today };
      const result = component['futureDateValidator'](control as any);
      expect(result).toBeNull();
    });
  });

  describe('validaciones de fechas', () => {
    beforeEach(() => {
      component['initForm']();
    });

    it('debería validar que la fecha de liberación sea posterior a hoy', () => {
      const releaseControl = component.productForm.get('date_release');
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      releaseControl?.setValue(yesterday.toISOString().split('T')[0]);
      
      expect(releaseControl?.errors).toEqual({ pastDate: true });
    });

    it('debería validar que la fecha de liberación sea igual o posterior a hoy', () => {
      const releaseControl = component.productForm.get('date_release');
      
      const today = new Date().toISOString().split('T')[0];
      releaseControl?.setValue(today);
      
      expect(releaseControl?.errors).toBeNull();
    });

    it('debería calcular correctamente la fecha de reestructuración para diferentes fechas', fakeAsync(() => {
      const testCases = [
        { release: '2024-01-15', expected: '2025-01-15' },
        { release: '2024-12-31', expected: '2025-12-31' },
        { release: '2024-02-29', expected: '2025-02-28' } // año bisiesto
      ];

      testCases.forEach(testCase => {
        const releaseControl = component.productForm.get('date_release');
        const revisionControl = component.productForm.get('date_revision');
        
        releaseControl?.setValue(testCase.release);
        tick();
        
        expect(revisionControl?.value).toBe(testCase.expected);
      });
    }));
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component['initForm']();
    });

    it('debería crear producto exitosamente', fakeAsync(() => {
      component.productForm.patchValue(mockProductData);
      productService.create.mockReturnValue(of(mockProduct));
      
      component.onSubmit();
      tick();
      
      expect(productService.create).toHaveBeenCalledWith(mockProductData);
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
    }));
  });

  describe('goBack', () => {
    it('debería navegar a la lista de productos', () => {
      component.goBack();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });
  });

  describe('getErrorMessage', () => {
    beforeEach(() => {
      component['initForm']();
    });

    it('debería retornar mensaje de error requerido', () => {
      const control = component.productForm.get('name');
      control?.markAsTouched();
      control?.setErrors({ required: true });
      
      const result = component.getErrorMessage('name');
      expect(result).toBe('Este campo es requerido');
    });

    it('debería retornar mensaje de error de URL inválida', () => {
      const control = component.productForm.get('logo');
      control?.markAsTouched();
      control?.setErrors({ invalidUrl: true });
      
      const result = component.getErrorMessage('logo');
      expect(result).toBe('Debe ser una URL válida');
    });

    it('debería retornar mensaje de error para fecha pasada', () => {
      const control = component.productForm.get('date_release');
      control?.markAsTouched();
      control?.setErrors({ pastDate: true });
      
      const result = component.getErrorMessage('date_release');
      expect(result).toBe('La fecha debe ser igual o mayor a hoy');
    });
  });
}); 