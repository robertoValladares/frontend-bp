import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ProductMenu } from '../../components/product-menu/product-menu';
import { ConfirmModal } from '../../../../shared/components/confirm-modal/confirm-modal';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { SkeletonLoader } from '../../../../shared/components/skeleton-loader/skeleton-loader';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductMenu, ConfirmModal, Pagination, SkeletonLoader],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private router = inject(Router);
  
  @ViewChild('deleteModal') deleteModal!: ConfirmModal;
  
  products: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm: string = '';
  loading = true;
  error: string | null = null;
  selectedProduct: Product | null = null;
  
  // Propiedades para paginación
  currentPage = 1;
  pageSize = 1;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    setTimeout(() => {
      this.productService.getAll().subscribe({
        next: (data: Product[]) => {
          this.products = data;
          this.filteredProducts = data;
          this.loading = false;
        },
        error: (err: any) => {
          console.error('Error al cargar productos:', err);
          this.error = 'Error al cargar los productos';
          this.loading = false;
        }
      });
    }, 3000);
  }

  // Getter para obtener los productos de la página actual
  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredProducts.slice(startIndex, endIndex);
  }

  onSearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      product.id.toString().toLowerCase().includes(term) ||
      product.name.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term)
    );
    // Resetear a la primera página cuando se busca
    this.currentPage = 1;
  }

  goToCreate(): void {
    this.router.navigate(['/products/create']);
  }

  onProductDeleted(productId: string): void {
    // Remover el producto de ambas listas
    this.products = this.products.filter(p => p.id !== productId);
    this.filteredProducts = this.filteredProducts.filter(p => p.id !== productId);
  }

  openMenu(product: Product): void {
    console.log('Menú abierto para:', product);
  }

  goToEdit(product: Product): void {
    this.router.navigate(['/products', product.id, 'edit']);
  }
  
  openDeleteModal(product: Product): void {
    this.selectedProduct = product;
    this.deleteModal.open();
  }
  
  confirmDelete(): void {
    if (this.selectedProduct) {
      this.productService.delete(this.selectedProduct.id).subscribe({
        next: () => {
          this.products = this.products.filter(p => p.id !== this.selectedProduct!.id);
          this.filteredProducts = this.filteredProducts.filter(p => p.id !== this.selectedProduct!.id);
          this.selectedProduct = null;
        },
        error: (err: any) => {
          console.error('Error al eliminar producto:', err);
          alert('Error al eliminar el producto');
          this.selectedProduct = null;
        }
      });
    }
  }

  changePageSize(newPageSize: number): void {
    this.pageSize = newPageSize;
    this.currentPage = 1;
  }
}
