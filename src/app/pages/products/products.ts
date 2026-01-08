import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Services } from '../../services';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class products implements OnInit {
  product: any;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private services: Services,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // First try to get from state
    if (history.state && history.state.product) {
      this.product = history.state.product;
      this.loading = false;
      // Fetch full details if we have an ID
      if (this.product.id && this.product.id.startsWith && !this.product.id.startsWith('/')) {
        this.fetchFullBookDetails(this.product.id);
      }
    } else {
      // Try to fetch by ID from route
      const bookId = this.route.snapshot.paramMap.get('id');
      if (bookId) {
        this.fetchFullBookDetails(bookId);
      } else {
        this.loading = false;
      }
    }
  }

  fetchFullBookDetails(bookId: string) {
    this.services.getBookById(bookId).subscribe({
      next: (book) => {
        if (book) {
          this.product = book;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  isInWishlist(): boolean {
    if (!this.product) return false;
    const wishlist = this.getWishlist();
    return wishlist.some((item: any) => item.id === this.product.id);
  }

  getWishlist(): any[] {
    const stored = localStorage.getItem('wishlist');
    return stored ? JSON.parse(stored) : [];
  }

  toggleWishlist(): void {
    if (!this.product) return;
    
    const wishlist = this.getWishlist();
    
    if (this.isInWishlist()) {
      const updatedWishlist = wishlist.filter((item: any) => item.id !== this.product.id);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    } else {
      wishlist.push(this.product);
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }
    this.cdr.detectChanges();
  }
}
