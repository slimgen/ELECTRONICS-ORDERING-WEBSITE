// Gadget Chamber - API Configuration
const API = {
    // Change this to your backend URL
    BASE_URL: 'http://localhost/gadget-chamber/backend',
    
    endpoints: {
        // Auth endpoints
        login: '/api/login',
        register: '/api/register',
        logout: '/api/logout',
        user: '/api/user',
        refresh: '/api/refresh',
        
        // Product endpoints
        products: '/api/products',
        featuredProducts: '/api/products/featured',
        productDetail: '/api/products/',
        categories: '/api/categories',
        
        // Cart endpoints
        cart: '/api/cart',
        cartAdd: '/api/cart/add',
        cartUpdate: '/api/cart/update/',
        cartRemove: '/api/cart/remove/',
        cartClear: '/api/cart/clear',
        
        // Order endpoints
        orders: '/api/orders',
        orderDetail: '/api/orders/',
        
        // Payment endpoints
        payment: '/api/payments/process',
        paymentStatus: '/api/payments/'
    },
    
    // Headers for JSON requests
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    
    // Get full URL
    getUrl(endpoint) {
        return this.BASE_URL + this.endpoints[endpoint];
    },
    
    // Get auth headers with token
    getAuthHeaders() {
        const token = Storage.getToken();
        return {
            ...this.headers,
            'Authorization': `Bearer ${token}`
        };
    },
    
    // Handle API response
    async handleResponse(response) {
        const data = await response.json();
        
        if (!response.ok) {
            // Handle 401 Unauthorized (token expired)
            if (response.status === 401) {
                Storage.logout();
                window.location.href = '/gadget-chamber/frontend/login.html';
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(data.message || 'Something went wrong');
        }
        
        return data;
    }
};