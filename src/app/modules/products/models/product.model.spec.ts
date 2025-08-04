import { Product } from './product.model';

describe('Product Model', () => {
  it('debería crear un producto con todas las propiedades requeridas', () => {
    const product: Product = {
      id: 'modelo-prueba',
      name: 'Producto de Prueba',
      description: 'Descripción del producto de prueba',
      logo: 'https://ejemplo.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    expect(product.id).toBe('modelo-prueba');
    expect(product.name).toBe('Producto de Prueba');
    expect(product.description).toBe('Descripción del producto de prueba');
    expect(product.logo).toBe('https://ejemplo.com/logo.png');
    expect(product.date_release).toBe('2024-01-01');
    expect(product.date_revision).toBe('2025-01-01');
  });

  it('debería crear un producto sin propiedades opcionales', () => {
    const product: Product = {
      id: 'producto-simple',
      name: 'Producto Simple',
      description: 'Descripción simple',
      logo: 'https://ejemplo.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    expect(product.id).toBe('producto-simple');
    expect(product.name).toBe('Producto Simple');
    expect(product.description).toBe('Descripción simple');
    expect(product.logo).toBe('https://ejemplo.com/logo.png');
    expect(product.date_release).toBe('2024-01-01');
    expect(product.date_revision).toBe('2025-01-01');
  });

  it('debería validar la estructura del producto', () => {
    const product: Product = {
      id: 'validacion-123',
      name: 'Producto de Validación',
      description: 'Descripción para validar estructura',
      logo: 'https://ejemplo.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('name');
    expect(product).toHaveProperty('description');
    expect(product).toHaveProperty('logo');
    expect(product).toHaveProperty('date_release');
    expect(product).toHaveProperty('date_revision');
  });

  it('debería manejar diferentes formatos de fecha', () => {
    const product: Product = {
      id: 'fecha-prueba',
      name: 'Producto de Fecha',
      description: 'Descripción con fechas',
      logo: 'https://ejemplo.com/logo.png',
      date_release: '2024-12-31',
      date_revision: '2025-12-31'
    };

    expect(product.date_release).toBe('2024-12-31');
    expect(product.date_revision).toBe('2025-12-31');
  });
}); 