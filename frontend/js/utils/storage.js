// Gadget Chamber - Local Storage Manager
const Storage = {
    // Set item
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    // Get item
    get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    },
    
    // Remove item
    remove(key) {
        localStorage.removeItem(key);
    },
    
    // Clear all
    clear() {
        localStorage.clear();
    },
    
    // ============= AUTH STORAGE =============
    
    // Set token
    setToken(token) {
        this.set('gadget_token', token);
    },
    
    // Get token
    getToken() {
        return this.get('gadget_token');
    },
    
    // Set user
    setUser(user) {
        this.set('gadget_user', user);
    },
    
    // Get user
    getUser() {
        return this.get('gadget_user');
    },
    
    // Check if logged in
    isLoggedIn() {
        return !!this.getToken();
    },
    
    // Logout user
    logout() {
        // Call logout API if needed
        if (this.isLoggedIn()) {
            fetch(API.getUrl('logout'), {
                method: 'POST',
                headers: API.getAuthHeaders()
            }).catch(err => console.log('Logout error:', err));
        }
        
        // Clear storage
        this.remove('gadget_token');
        this.remove('gadget_user');
        this.remove('gadget_cart');
        
        // Redirect to login
        window.location.href = '/gadget-chamber/frontend/login.html';
    },
    
    // ============= CART STORAGE =============
    
    // Get cart
    getCart() {
        return this.get('gadget_cart') || [];
    },
    
    // Set cart
    setCart(cart) {
        this.set('gadget_cart', cart);
        this.updateCartCount();
        
        // Sync with backend if logged in
        if (this.isLoggedIn()) {
            this.syncCartWithBackend(cart);
        }
    },
    
    // Add to cart
    addToCart(product, quantity = 1) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image || 'assets/images/product-placeholder.jpg',
                quantity: quantity,
                specs: product.specs || ''
            });
        }
        
        this.setCart(cart);
        return cart;
    },
    
    // Remove from cart
    removeFromCart(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => item.id !== productId);
        this.setCart(cart);
        return cart;
    },
    
    // Update quantity
    updateCartItem(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                return this.removeFromCart(productId);
            }
            item.quantity = quantity;
            this.setCart(cart);
        }
        
        return cart;
    },
    
    // Clear cart
    clearCart() {
        this.setCart([]);
        
        // Clear backend cart if logged in
        if (this.isLoggedIn()) {
            fetch(API.getUrl('cartClear'), {
                method: 'DELETE',
                headers: API.getAuthHeaders()
            }).catch(err => console.log('Clear cart error:', err));
        }
    },
    
    // Get cart total
    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },
    
    // Get cart count
    getCartCount() {
        const cart = this.getCart();
        return cart.reduce((count, item) => count + item.quantity, 0);
    },
    
    // Update cart count badge
    updateCartCount() {
        const count = this.getCartCount();
        const badges = document.querySelectorAll('#cartCount, .cart-badge, .nav-icon .badge');
        
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    },
    
    // Sync cart with backend
    async syncCartWithBackend(cart) {
        if (!this.isLoggedIn()) return;
        
        try {
            for (const item of cart) {
                await fetch(API.getUrl('cartAdd'), {
                    method: 'POST',
                    headers: API.getAuthHeaders(),
                    body: JSON.stringify({
                        product_id: item.id,
                        quantity: item.quantity
                    })
                });
            }
        } catch (error) {
            console.log('Cart sync error:', error);
        }
    },
    
    // ============= WISHLIST STORAGE =============
    
    // Get wishlist
    getWishlist() {
        return this.get('gadget_wishlist') || [];
    },
    
    // Add to wishlist
    addToWishlist(product) {
        const wishlist = this.getWishlist();
        
        if (!wishlist.find(item => item.id === product.id)) {
            wishlist.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                addedAt: new Date().toISOString()
            });
            this.set('gadget_wishlist', wishlist);
            this.updateWishlistCount();
        }
        
        return wishlist;
    },
    
    // Remove from wishlist
    removeFromWishlist(productId) {
        let wishlist = this.getWishlist();
        wishlist = wishlist.filter(item => item.id !== productId);
        this.set('gadget_wishlist', wishlist);
        this.updateWishlistCount();
        return wishlist;
    },
    
    // Update wishlist count
    updateWishlistCount() {
        const wishlist = this.getWishlist();
        const badges = document.querySelectorAll('#wishlistCount');
        
        badges.forEach(badge => {
            badge.textContent = wishlist.length;
            badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
        });
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    Storage.updateCartCount();
    Storage.updateWishlistCount();
});