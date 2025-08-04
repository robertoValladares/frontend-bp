import { Component, inject, Input, Output, EventEmitter, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-menu.html',
  styleUrl: './product-menu.css'
})
export class ProductMenu implements OnInit, OnDestroy {
  private router = inject(Router);
  private productService = inject(ProductService);

  @Input() product!: Product;
  @Output() edit = new EventEmitter<Product>();
  @Output() delete = new EventEmitter<Product>();

  open = false;
  
  private static openMenuId: string | null = null;

  ngOnInit(): void {
    document.addEventListener('click', this.handleClickOutside.bind(this));
    document.addEventListener('closeOtherMenus', this.handleCloseOtherMenus.bind(this) as EventListener);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.handleClickOutside.bind(this));
    document.removeEventListener('closeOtherMenus', this.handleCloseOtherMenus.bind(this) as EventListener);
  }

  @HostListener('click', ['$event'])
  onMenuClick(event: Event): void {
    event.stopPropagation();
  }

  private handleClickOutside(event: Event): void {
    if (this.open) {
      this.closeMenu();
    }
  }

  private handleCloseOtherMenus(event: Event): void {
    const customEvent = event as CustomEvent;
    if (customEvent.detail.currentId !== this.product.id && this.open) {
      this.closeMenu();
    }
  }

  toggleMenu(event: Event): void {
    event.stopPropagation();
    
    if (this.open) {
      this.closeMenu();
    } else {
      if (ProductMenu.openMenuId && ProductMenu.openMenuId !== this.product.id) {
        document.dispatchEvent(new CustomEvent('closeOtherMenus', { 
          detail: { currentId: this.product.id } 
        }));
      }
      
      this.openMenu();
    }
  }

  openMenu(): void {
    this.open = true;
    ProductMenu.openMenuId = this.product.id;
  }

  closeMenu(): void {
    this.open = false;
    if (ProductMenu.openMenuId === this.product.id) {
      ProductMenu.openMenuId = null;
    }
  }

  onEdit(): void {
    this.edit.emit(this.product);
    this.closeMenu();
  }

  onDelete(): void {
    this.delete.emit(this.product);
    this.closeMenu();
  }
}
