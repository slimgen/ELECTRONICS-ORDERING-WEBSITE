// Gadget Chamber - Local Storage Manager
const Storage = {
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    clear() {
        localStorage.clear();
    },

    // Cart specific
    getCart() {
        return this.get('gadget_cart') || [];
    },

    setCart(cart) {
        this.set('gadget_cart', cart);
        this.updateCartCount();
    },

    // Auth specific
    setToken(token) {
        this.set('auth_token', token);
    },

    getToken() {
        return this.get('auth_token');
    },

    setUser(user) {
        this.set('user', user);
    },

    getUser() {
        return this.get('user');
    },

    updateCartCount() {
        const cart = this.getCart();
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        const badges = document.querySelectorAll('#cartCount, .cart-badge');
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    },

    isLoggedIn() {
        return !!this.getToken();
    },

    logout() {
        this.remove('auth_token');
        this.remove('user');
        this.remove('gadget_cart');
        window.location.href = 'login.html';
    }
};

// Auto-update cart count on page load
document.addEventListener('DOMContentLoaded', () => {
    Storage.updateCartCount();
});