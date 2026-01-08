import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class Wishlist implements OnInit {
  wishlistItems: any[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    const stored = localStorage.getItem('wishlist');
    this.wishlistItems = stored ? JSON.parse(stored) : [];
  }

  removeFromWishlist(item: any): void {
    this.wishlistItems = this.wishlistItems.filter(book => book.id !== item.id);
    localStorage.setItem('wishlist', JSON.stringify(this.wishlistItems));
  }

  viewProductDetail(product: any): void {
    this.router.navigate(
      ['/products', product.id],
      { state: { product } }
    );
  }

  clearWishlist(): void {
    this.wishlistItems = [];
    localStorage.setItem('wishlist', JSON.stringify(this.wishlistItems));
  }
}
