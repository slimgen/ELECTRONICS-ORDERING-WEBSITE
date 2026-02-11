// Gadget Chamber - API Configuration
const API = {
    BASE_URL: 'http://localhost/gadget-chamber/backend',
    endpoints: {
        login: '/auth/login.php',
        register: '/auth/register.php',
        products: '/products/products.php',
        cart: '/cart/cart.php',
        checkout: '/orders/checkout.php',
        payment: '/payments/process.php'
    },

    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },

    getUrl(endpoint) {
        return this.BASE_URL + this.endpoints[endpoint];
    }
};