  import { Injectable } from '@angular/core';
  import { BehaviorSubject } from 'rxjs';

  export interface CartItem {
    imageUrl:string;
    productId: number;
    name: string;
    price: number;
    quantity: number;
    stock: number; 
  }

  @Injectable({
    providedIn: 'root',
  })
  export class CartService {
    private storageKey = 'my-app-cart'; // Change key name if needed
    private cartSubject = new BehaviorSubject<CartItem[]>(this.loadCartFromStorage());

    cart$ = this.cartSubject.asObservable();

    private loadCartFromStorage(): CartItem[] {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    }

    private saveCartToStorage(cart: CartItem[]) {
      localStorage.setItem(this.storageKey, JSON.stringify(cart));
    }

    addToCart(item: CartItem) {
      const current = [...this.cartSubject.value];
      const index = current.findIndex(i => i.productId === item.productId);

      if (index === -1) {
        // if (item.stock <= 0) {
        //   alert(`❌ ${item.name} is out of stock!`);
        //   return;
        // }
        current.push(item);
        this.cartSubject.next(current);
        this.saveCartToStorage(current);
      }
    }

    // cart.service.ts
buyNow(item: CartItem) {
  const current = [...this.cartSubject.value];
  const index = current.findIndex(i => i.productId === item.productId);

  if (index === -1) {
    if (item.stock <= 0) {
      alert(`❌ ${item.name} is out of stock!`);
      return;
    }
    current.push(item);          // add item to cart
  } else {
    if (current[index].quantity < item.stock) {
      current[index].quantity += 1;
    } else {
      alert(`⚠️ Only ${item.stock} left for ${item.name}`);
      return;
    }
  }

  this.cartSubject.next(current);
  this.saveCartToStorage(current);
}


    
    removeFromCart(productId: number) {
    const current = [...this.cartSubject.value];
    const removedItem = current.find(i => i.productId === productId);

      if (removedItem) {
       const updated = current.filter(i => i.productId !== productId);
        this.cartSubject.next(updated);
        this.saveCartToStorage(updated);
        alert(`❌ "${removedItem.name}" removed from cart.`);
      }
    }

    clearCart() {
    if (this.cartSubject.value.length === 0) {
      alert('🛒 Your cart is already empty.');
      return;
    }

    
      this.cartSubject.next([]);
      this.saveCartToStorage([]);
      alert('🧹 Cart cleared successfully!');
  }

    getCartItems(): CartItem[] {
      return [...this.cartSubject.value];
    }

    getCartCount(): number {
      return this.cartSubject.value.reduce((acc, item) => acc + item.quantity, 0);
    }

    getCartTotal(): number {
      return this.cartSubject.value.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
    }

    updateCartQuantity(productId: number, newQuantity: number) {
      const current = [...this.cartSubject.value];
      const index = current.findIndex(i => i.productId === productId);

      if (index > -1) {
        const item = current[index];
        if (newQuantity > item.stock) {
          alert(`⚠️ Only ${item.stock} quantity left for ${item.name}`);
          return;
        }
        if (newQuantity <= 0) {
          current.splice(index, 1); // remove item
        } else {
          current[index].quantity = newQuantity;
        }
        this.cartSubject.next(current);
        this.saveCartToStorage(current);
      }
    }
  }
