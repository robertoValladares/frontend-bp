# Frontend BP - Gestión de Productos

Aplicación Angular para la gestión de productos con funcionalidades CRUD completas.

## Instalación y Ejecución

### Prerrequisitos
- Node.js (versión 22 o superior)
- npm

### Instalación
```bash
# Clonar el repositorio
git clone 
cd frontend-bp

# Instalar dependencias
npm install
```

### Ejecutar la aplicación
```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`

## Pruebas Unitarias

### Ejecutar todas las pruebas
```bash
npm test
```

### Ejecutar pruebas con cobertura
```bash
npm test -- --coverage
```

### Ejecutar pruebas en modo watch
```bash
npm test -- --watch
```

### Ejecutar pruebas específicas
```bash
# Solo pruebas de productos
npm test -- --testPathPatterns="product"

# Solo pruebas de servicios
npm test -- --testPathPatterns="service"
```



## Tecnologías Utilizadas

- Angular 20 - Framework principal
- Jest - Framework de testing
- RxJS - Manejo de observables
- Reactive Forms - Formularios reactivos
- Angular Router - Navegación

## Funcionalidades

### Gestión de Productos
- Listar productos con paginación
- Buscar productos por nombre, ID o descripción
- Crear nuevos productos
- Editar productos existentes
- Eliminar productos con confirmación
- Validación de formularios en tiempo real

### Validaciones
- ID único (verificación asíncrona)
- URL válida para logo
- Fecha de liberación futura
- Cálculo automático de fecha de reestructuración (1 año después)

## Cobertura de Pruebas

El proyecto incluye pruebas unitarias para:

- Servicios - ProductService (100% cobertura)
- Componentes - ProductList, ProductCreate, ProductMenu
- Modelos - Product interface
- Validadores - URL, fechas, ID único
