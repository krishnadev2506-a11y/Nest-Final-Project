import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Services } from '../../services';

@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card implements OnInit {
  cards: any[] = [];

  constructor(
    private services: Services,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.services.getBooks().subscribe((data: any) => {
      this.cards = data;
    });
  }

  viewProductDetail(product: any) {
    this.router.navigate(
      ['/products', product.id],
      { state: { product } }
    );
  }

  isInWishlist(product: any): boolean {
    const wishlist = this.getWishlist();
    return wishlist.some((item: any) => item.id === product.id);
  }

  getWishlist(): any[] {
    const stored = localStorage.getItem('wishlist');
    return stored ? JSON.parse(stored) : [];
  }

  addToWishlist(product: any, event: Event): void {
    event.stopPropagation();
    const wishlist = this.getWishlist();
    
    if (!this.isInWishlist(product)) {
      wishlist.push(product);
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
      this.cdr.detectChanges();
    }
  }

  removeFromWishlist(product: any, event: Event): void {
    event.stopPropagation();
    const wishlist = this.getWishlist();
    const updatedWishlist = wishlist.filter((item: any) => item.id !== product.id);
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    this.cdr.detectChanges();
  }
}
