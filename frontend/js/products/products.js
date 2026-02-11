// Gadget Chamber - Products Handler
const Products = {
    // Get featured products
    async getFeatured() {
        try {
            const response = await fetch(API.getUrl('featuredProducts'), {
                method: 'GET',
                headers: API.headers
            });
            
            const data = await API.handleResponse(response);
            return data.data || [];
            
        } catch (error) {
            console.error('Get featured products error:', error);
            return this.getDemoFeaturedProducts();
        }
    },
    
    // Get all products
    async getAll(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = API.getUrl('products') + (queryString ? `?${queryString}` : '');
            
            const response = await fetch(url, {
                method: 'GET',
                headers: API.headers
            });
            
            const data = await API.handleResponse(response);
            return data.data || [];
            
        } catch (error) {
            console.error('Get products error:', error);
            return this.getDemoProducts();
        }
    },
    
    // Get product by ID
    async getById(id) {
        try {
            const response = await fetch(API.getUrl('productDetail') + id, {
                method: 'GET',
                headers: API.headers
            });
            
            const data = await API.handleResponse(response);
            return data.data || null;
            
        } catch (error) {
            console.error('Get product error:', error);
            return this.getDemoProductById(id);
        }
    },
    
    // Get products by category
    async getByCategory(slug) {
        try {
            const response = await fetch(API.getUrl('products') + `/category/${slug}`, {
                method: 'GET',
                headers: API.headers
            });
            
            const data = await API.handleResponse(response);
            return data.data || [];
            
        } catch (error) {
            console.error('Get category products error:', error);
            return this.getDemoProducts();
        }
    },
    
    // Load featured products to page
    async loadFeaturedProducts(containerId = 'featuredProducts') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Show loading
        container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading products...</div>';
        
        const products = await this.getFeatured();
        
        if (products.length === 0) {
            container.innerHTML = '<p class="no-products">No products found</p>';
            return;
        }
        
        let html = '';
        products.forEach(product => {
            html += this.renderProductCard(product);
        });
        
        container.innerHTML = html;
        
        // Add event listeners to product buttons
        this.addProductEventListeners();
    },
    
    // Render product card
    renderProductCard(product) {
        const image = product.primary_image || product.image || 'assets/images/product-placeholder.jpg';
        const price = parseFloat(product.price).toLocaleString();
        const oldPrice = product.compare_price ? parseFloat(product.compare_price).toLocaleString() : null;
        
        return `
            <div class="product-card" data-product-id="${product.id}">
                ${product.badge ? `<div class="product-badge"><span class="badge-${product.badge}">${product.badge}</span></div>` : ''}
                <div class="product-image">
                    <img src="${image}" alt="${product.name}">
                    <div class="product-overlay">
                        <button class="quick-view" onclick="Products.quickView(${product.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="add-to-cart" onclick="Products.addToCart(${product.id})">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                        <button class="add-to-wishlist" onclick="Products.addToWishlist(${product.id})">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${product.category_name || 'Electronics'}</div>
                    <h3 class="product-name">
                        <a href="product-detail.html?id=${product.id}">${product.name}</a>
                    </h3>
                    <div class="product-price">
                        <span class="current-price">₦${price}</span>
                        ${oldPrice ? `<span class="old-price">₦${oldPrice}</span>` : ''}
                    </div>
                    <div class="product-rating">
                        ${this.renderRating(product.average_rating || 5)}
                        <span>(${product.review_count || 0})</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render rating stars
    renderRating(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    },
    
    // Add to cart
    async addToCart(productId, quantity = 1) {
        const product = await this.getById(productId);
        
        if (product) {
            Storage.addToCart(product, quantity);
            
            // Show notification
            this.showNotification(`${product.name} added to cart!`, 'success');
        }
    },
    
    // Add to wishlist
    addToWishlist(productId) {
        const product = this.getDemoProductById(productId);
        
        if (product) {
            Storage.addToWishlist(product);
            this.showNotification(`${product.name} added to wishlist!`, 'success');
        }
    },
    
    // Quick view product
    quickView(productId) {
        // Implement modal quick view
        console.log('Quick view product:', productId);
    },
    
    // Show notification
    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },
    
    // Add event listeners to product buttons
    addProductEventListeners() {
        // Add to cart buttons
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const productCard = e.target.closest('.product-card');
                const productId = productCard.dataset.productId;
                this.addToCart(parseInt(productId));
            });
        });
        
        // Add to wishlist buttons
        document.querySelectorAll('.add-to-wishlist').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const productCard = e.target.closest('.product-card');
                const productId = productCard.dataset.productId;
                this.addToWishlist(parseInt(productId));
            });
        });
    },
    
    // ============= DEMO DATA =============
    
    // Demo featured products
    getDemoFeaturedProducts() {
        return [
            {
                id: 1,
                name: 'MacBook Pro 16" M3',
                price: 2450000,
                compare_price: 2650000,
                image: 'assets/images/macbook-pro.jpg',
                category_name: 'Laptops',
                badge: 'new',
                average_rating: 5,
                review_count: 24
            },
            {
                id: 2,
                name: 'iPhone 15 Pro Max',
                price: 1250000,
                compare_price: 1350000,
                image: 'assets/images/iphone-15.jpg',
                category_name: 'Smartphones',
                badge: 'hot',
                average_rating: 5,
                review_count: 56
            },
            {
                id: 3,
                name: 'Sony WH-1000XM5',
                price: 245000,
                compare_price: 295000,
                image: 'assets/images/sony-headphones.jpg',
                category_name: 'Audio',
                badge: 'sale',
                average_rating: 4.5,
                review_count: 128
            },
            {
                id: 4,
                name: 'PS5 Digital Edition',
                price: 485000,
                compare_price: 525000,
                image: 'assets/images/ps5.jpg',
                category_name: 'Gaming',
                badge: 'hot',
                average_rating: 5,
                review_count: 89
            }
        ];
    },
    
    // Demo products
    getDemoProducts() {
        return this.getDemoFeaturedProducts();
    },
    
    // Demo product by ID
    getDemoProductById(id) {
        const products = this.getDemoProducts();
        return products.find(p => p.id == id) || products[0];
    }
};

// Initialize products on page load
document.addEventListener('DOMContentLoaded', () => {
    // Load featured products if container exists
    if (document.getElementById('featuredProducts')) {
        Products.loadFeaturedProducts();
    }
});