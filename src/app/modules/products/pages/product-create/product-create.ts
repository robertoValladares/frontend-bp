import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, AsyncValidatorFn } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Observable, map, catchError, of, switchMap } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-create.html',
  styleUrl: './product-create.css'
})
export class ProductCreate implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  
  productForm!: FormGroup;
  loading = false;
  error: string | null = null;
  isEditMode = false;
  productId: string = '';

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  private checkEditMode(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.productId = params['id'];
        setTimeout(() => {
          this.productForm.get('id')?.disable();
        }, 0);
        this.loadProduct();
      }
    });
  }

  loadProduct(): void {
    this.loading = true;
    this.error = null;
    
    this.route.params.pipe(
      switchMap(params => {
        this.productId = params['id'];
        return this.productService.getById(this.productId);
      })
    ).subscribe({
      next: (product) => {
        const idControl = this.productForm.get('id');
        const revisionControl = this.productForm.get('date_revision');
        
        idControl?.enable();
        revisionControl?.enable();
        
        this.productForm.patchValue(product);
        
        idControl?.disable();
        revisionControl?.disable();
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar producto:', err);
        this.error = 'Error al cargar el producto. Verifica que el ID sea correcto.';
        this.loading = false;
      }
    });
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      id: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(10)
      ], [this.idValidator()]],
      name: ['', [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(100)
      ]],
      description: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200)
      ]],
      logo: ['', [
        Validators.required,
        this.urlValidator
      ]],
      date_release: ['', [
        Validators.required,
        this.futureDateValidator
      ]],
      date_revision: [{ value: '', disabled: true }, [
        Validators.required
      ]]
    });

    this.productForm.get('date_release')?.valueChanges.subscribe((releaseDate) => {
      if (releaseDate) {
        const release = new Date(releaseDate);
        const oneYearLater = new Date(release);
        oneYearLater.setFullYear(release.getFullYear() + 1);
        
        const formattedDate = oneYearLater.toISOString().split('T')[0];
        
        this.productForm.get('date_revision')?.setValue(formattedDate);
      } else {
        this.productForm.get('date_revision')?.setValue('');
      }
    });
  }

  private urlValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    try {
      new URL(control.value);
      return null;
    } catch {
      return { invalidUrl: true };
    }
  }

  private futureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return selectedDate >= today ? null : { pastDate: true };
  }

  private idValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || this.isEditMode) return of(null);
      
      return this.productService.verifyIdExists(control.value).pipe(
        map(exists => exists ? { idExists: true } : null)
      );
    };
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.loading = true;
      this.error = null;
      
      let productData = this.productForm.value;
      
      if (this.isEditMode) {
        const idControl = this.productForm.get('id');
        const revisionControl = this.productForm.get('date_revision');
        
        idControl?.enable();
        revisionControl?.enable();
        productData = this.productForm.value;
        idControl?.disable();
        revisionControl?.disable();
        
        this.productService.update(this.productId, productData).subscribe({
          next: (updatedProduct) => {
            this.loading = false;
            this.router.navigate(['/products']);
          },
          error: (err) => {
            console.error('Error al actualizar producto:', err);
            this.error = 'Error al actualizar el producto. Inténtalo de nuevo.';
            this.loading = false;
          }
        });
      } else {
        const revisionControl = this.productForm.get('date_revision');
        revisionControl?.enable();
        productData = this.productForm.value;
        revisionControl?.disable();
        
        this.productService.create(productData).subscribe({
          next: (createdProduct) => {
            this.loading = false;
            this.router.navigate(['/products']);
          },
          error: (err) => {
            console.error('Error al crear producto:', err);
            this.error = 'Error al crear el producto. Inténtalo de nuevo.';
            this.loading = false;
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onReset(): void {
    if (this.isEditMode) {
      this.loadProduct();
    } else {
      this.productForm.reset();
    }
    this.error = null;
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.productForm.get(fieldName);
    if (!control?.errors || !control.touched) return '';

    const errors = control.errors;
    
    if (errors['required']) return 'Este campo es requerido';
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres`;
    if (errors['invalidUrl']) return 'Debe ser una URL válida';
    if (errors['pastDate']) return 'La fecha debe ser igual o mayor a hoy';
    if (errors['idExists']) return 'Este ID ya existe';
    
    return 'Campo inválido';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.productForm.get(fieldName);
    return !!(control?.invalid && control?.touched);
  }
}
