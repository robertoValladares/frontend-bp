import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ProductMenu } from './product-menu';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

describe('ProductMenu', () => {
  let component: ProductMenu;
  let fixture: ComponentFixture<ProductMenu>;
  let router: any;
  let productService: any;

  const mockProduct: Product = {
    id: 'menu-producto',
    name: 'Producto del Menú',
    description: 'Descripción del producto del menú',
    logo: 'https://ejemplo.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(async () => {
    const routerMock = {
      navigate: jest.fn()
    };

    const productServiceMock = {
      delete: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductMenu],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ProductService, useValue: productServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductMenu);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    productService = TestBed.inject(ProductService);
    
    component.product = mockProduct;
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debería agregar event listeners', () => {
      jest.spyOn(document, 'addEventListener');
      
      component.ngOnInit();
      
      expect(document.addEventListener).toHaveBeenCalledWith('click', expect.any(Function));
      expect(document.addEventListener).toHaveBeenCalledWith('closeOtherMenus', expect.any(Function));
    });
  });

  describe('ngOnDestroy', () => {
    it('debería remover event listeners', () => {
      jest.spyOn(document, 'removeEventListener');
      
      component.ngOnDestroy();
      
      expect(document.removeEventListener).toHaveBeenCalledWith('click', expect.any(Function));
      expect(document.removeEventListener).toHaveBeenCalledWith('closeOtherMenus', expect.any(Function));
    });
  });

  describe('onMenuClick', () => {
    it('debería detener la propagación del evento', () => {
      const event = new Event('click');
      jest.spyOn(event, 'stopPropagation');
      
      component.onMenuClick(event);
      
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('openMenu', () => {
    it('debería abrir menú y establecer openMenuId estático', () => {
      component.openMenu();
      
      expect(component.open).toBe(true);
      expect((ProductMenu as any).openMenuId).toBe('menu-producto');
    });
  });

  describe('closeMenu', () => {
    it('debería cerrar menú y limpiar openMenuId estático cuando coincide', () => {
      component.open = true;
      (ProductMenu as any).openMenuId = 'menu-producto';
      
      component.closeMenu();
      
      expect(component.open).toBe(false);
      expect((ProductMenu as any).openMenuId).toBeNull();
    });
  });

  describe('onEdit', () => {
    it('debería emitir evento edit y cerrar menú', () => {
      jest.spyOn(component.edit, 'emit');
      jest.spyOn(component, 'closeMenu');
      
      component.onEdit();
      
      expect(component.edit.emit).toHaveBeenCalledWith(mockProduct);
      expect(component.closeMenu).toHaveBeenCalled();
    });
  });

  describe('onDelete', () => {
    it('debería emitir evento delete y cerrar menú', () => {
      jest.spyOn(component.delete, 'emit');
      jest.spyOn(component, 'closeMenu');
      
      component.onDelete();
      
      expect(component.delete.emit).toHaveBeenCalledWith(mockProduct);
      expect(component.closeMenu).toHaveBeenCalled();
    });
  });
});
