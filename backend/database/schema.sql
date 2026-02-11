-- =========================================
-- GADGET CHAMBER ELECTRONICS DATABASE
-- Complete MySQL Schema
-- =========================================

-- Drop database if exists
DROP DATABASE IF EXISTS gadget_chamber_db;
CREATE DATABASE gadget_chamber_db;
USE gadget_chamber_db;

-- =========================================
-- ROLES TABLE
-- =========================================
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- USERS TABLE
-- =========================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(255) DEFAULT 'default-avatar.png',
    email_verified BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT,
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- =========================================
-- ADDRESSES TABLE
-- =========================================
CREATE TABLE addresses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    address_type ENUM('home', 'office', 'other') DEFAULT 'home',
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20) NOT NULL,
    street_address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'Nigeria',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_address (user_id)
);

-- =========================================
-- CATEGORIES TABLE
-- =========================================
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    image VARCHAR(255),
    parent_id INT DEFAULT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_status (status)
);

-- =========================================
-- PRODUCTS TABLE
-- =========================================
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT,
    short_description VARCHAR(500),
    price DECIMAL(10,2) NOT NULL,
    compare_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100),
    quantity INT DEFAULT 0,
    stock_status ENUM('in_stock', 'out_of_stock', 'pre_order') DEFAULT 'in_stock',
    brand VARCHAR(100),
    model VARCHAR(100),
    warranty VARCHAR(100),
    specifications JSON,
    images JSON,
    featured BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    views INT DEFAULT 0,
    sold_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_slug (slug),
    INDEX idx_status_status (status),
    INDEX idx_featured (featured),
    INDEX idx_category (category_id),
    FULLTEXT INDEX idx_search (name, description, short_description)
);

-- =========================================
-- PRODUCT IMAGES TABLE
-- =========================================
CREATE TABLE product_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product (product_id)
);

-- =========================================
-- CARTS TABLE
-- =========================================
CREATE TABLE carts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    session_id VARCHAR(100),
    total_items INT DEFAULT 0,
    total_amount DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_cart (user_id),
    INDEX idx_session (session_id)
);

-- =========================================
-- CART ITEMS TABLE
-- =========================================
CREATE TABLE cart_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cart_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_product (cart_id, product_id),
    INDEX idx_cart (cart_id),
    INDEX idx_product (product_id)
);

-- =========================================
-- ORDERS TABLE
-- =========================================
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    address_id INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    shipping_amount DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('card', 'transfer', 'mobile_money', 'cash') NOT NULL,
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    order_status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
    shipping_method VARCHAR(100),
    tracking_number VARCHAR(100),
    notes TEXT,
    admin_notes TEXT,
    estimated_delivery DATE,
    delivered_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE RESTRICT,
    INDEX idx_order_number (order_number),
    INDEX idx_user (user_id),
    INDEX idx_status (order_status),
    INDEX idx_payment (payment_status),
    INDEX idx_created (created_at)
);

-- =========================================
-- ORDER ITEMS TABLE
-- =========================================
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    product_sku VARCHAR(100),
    product_image VARCHAR(255),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id),
    INDEX idx_product (product_id)
);

-- =========================================
-- PAYMENTS TABLE
-- =========================================
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    transaction_id VARCHAR(100) UNIQUE,
    reference VARCHAR(100) UNIQUE,
    payment_method ENUM('card', 'transfer', 'mobile_money', 'cash') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'success', 'failed', 'cancelled') DEFAULT 'pending',
    gateway_response JSON,
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_payment (order_id),
    INDEX idx_transaction (transaction_id),
    INDEX idx_reference (reference)
);

-- =========================================
-- REVIEWS TABLE
-- =========================================
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    order_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    comment TEXT,
    pros TEXT,
    cons TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    helpful_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product_review (user_id, product_id),
    INDEX idx_product_rating (product_id, rating),
    INDEX idx_status (status)
);

-- =========================================
-- WISHLIST TABLE
-- =========================================
CREATE TABLE wishlists (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id),
    INDEX idx_user_wishlist (user_id)
);

-- =========================================
-- ACTIVITY LOGS TABLE
-- =========================================
CREATE TABLE activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_activity (user_id),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
);

-- =========================================
-- INSERT DEFAULT DATA
-- =========================================

-- Insert roles
INSERT INTO roles (name, description) VALUES
('admin', 'Administrator with full access'),
('customer', 'Regular customer'),
('manager', 'Store manager');

-- Insert admin user (password: admin123)
INSERT INTO users (role_id, full_name, email, phone, password_hash, email_verified, status) VALUES
(1, 'Gadget Chamber Admin', 'admin@gadgetchamber.com', '08012345678', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, 'active');

-- Insert demo customer (password: customer123)
INSERT INTO users (role_id, full_name, email, phone, password_hash, email_verified, status) VALUES
(2, 'John Doe', 'customer@gadgetchamber.com', '08098765432', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, 'active');

-- Insert categories
INSERT INTO categories (name, slug, description, icon, image, status, sort_order) VALUES
('Laptops', 'laptops', 'High-performance laptops for work and gaming', 'fa-laptop', 'laptops-category.jpg', 'active', 1),
('Smartphones', 'smartphones', 'Latest smartphones and accessories', 'fa-mobile-alt', 'phones-category.jpg', 'active', 2),
('Audio', 'audio', 'Premium headphones, earbuds and speakers', 'fa-headphones', 'audio-category.jpg', 'active', 3),
('Gaming', 'gaming', 'Gaming consoles, controllers and accessories', 'fa-gamepad', 'gaming-category.jpg', 'active', 4),
('TVs', 'tvs', '4K and OLED televisions', 'fa-tv', 'tvs-category.jpg', 'active', 5),
('Cameras', 'cameras', 'DSLR, mirrorless and action cameras', 'fa-camera', 'cameras-category.jpg', 'active', 6);

-- Insert sample products
INSERT INTO products (category_id, name, slug, description, short_description, price, compare_price, quantity, sku, brand, model, specifications, featured, status) VALUES
(1, 'MacBook Pro 16" M3', 'macbook-pro-16-m3', 'The most powerful MacBook Pro ever with M3 chip', 'Apple M3 chip, 16-core GPU, 16GB RAM, 1TB SSD', 2450000.00, 2650000.00, 15, 'MBP-M3-16-1TB', 'Apple', 'MacBook Pro 16"', '{"chip": "M3 Pro", "ram": "16GB", "storage": "1TB SSD", "display": "16-inch Liquid Retina XDR", "battery": "22 hours"}', TRUE, 'active'),
(2, 'iPhone 15 Pro Max', 'iphone-15-pro-max', 'The ultimate iPhone with titanium design', '6.7" Super Retina XDR, A17 Pro, 256GB', 1250000.00, 1350000.00, 25, 'IP15PM-256-NT', 'Apple', 'iPhone 15 Pro Max', '{"display": "6.7-inch Super Retina XDR", "chip": "A17 Pro", "storage": "256GB", "camera": "48MP Main", "battery": "29 hours video"}', TRUE, 'active'),
(3, 'Sony WH-1000XM5', 'sony-wh-1000xm5', 'Industry-leading noise canceling headphones', 'Wireless, 30-hour battery, LDAC support', 245000.00, 295000.00, 40, 'SONY-WH1000XM5', 'Sony', 'WH-1000XM5', '{"type": "Over-ear", "battery": "30 hours", "noise_canceling": "Yes", "bluetooth": "5.2", "codec": "LDAC"}', TRUE, 'active'),
(4, 'PS5 Digital Edition', 'ps5-digital-edition', 'PlayStation 5 Digital Edition console', 'Ultra-fast SSD, 4K gaming, 1TB storage', 485000.00, 525000.00, 12, 'PS5-DE-1TB', 'Sony', 'PlayStation 5', '{"storage": "1TB SSD", "resolution": "4K", "frame_rate": "120fps", "controller": "DualSense"}', TRUE, 'active');

-- Insert product images
INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(1, 'macbook-pro-16-1.jpg', TRUE, 1),
(1, 'macbook-pro-16-2.jpg', FALSE, 2),
(2, 'iphone-15-pro-max-1.jpg', TRUE, 1),
(2, 'iphone-15-pro-max-2.jpg', FALSE, 2),
(3, 'sony-wh1000xm5-1.jpg', TRUE, 1),
(3, 'sony-wh1000xm5-2.jpg', FALSE, 2),
(4, 'ps5-1.jpg', TRUE, 1),
(4, 'ps5-2.jpg', FALSE, 2);

-- Insert demo address
INSERT INTO addresses (user_id, address_type, recipient_name, recipient_phone, street_address, city, state, is_default) VALUES
(2, 'home', 'John Doe', '08098765432', '15 Admiralty Way', 'Lekki Phase 1', 'Lagos', TRUE);

-- Create cart for demo user
INSERT INTO carts (user_id, total_items, total_amount) VALUES
(2, 2, 1495000.00);

-- Insert cart items
INSERT INTO cart_items (cart_id, product_id, quantity, price) VALUES
(1, 2, 1, 1250000.00),
(1, 3, 1, 245000.00);

-- =========================================
-- CREATE TRIGGERS
-- =========================================

-- Update cart totals trigger
DELIMITER $$
CREATE TRIGGER update_cart_totals AFTER INSERT ON cart_items
FOR EACH ROW
BEGIN
    UPDATE carts 
    SET total_items = (SELECT SUM(quantity) FROM cart_items WHERE cart_id = NEW.cart_id),
        total_amount = (SELECT SUM(quantity * price) FROM cart_items WHERE cart_id = NEW.cart_id)
    WHERE id = NEW.cart_id;
END$$
DELIMITER ;

-- Update product sold count trigger
DELIMITER $$
CREATE TRIGGER update_product_sold_count AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE products 
    SET sold_count = sold_count + NEW.quantity,
        quantity = quantity - NEW.quantity
    WHERE id = NEW.product_id;
END$$
DELIMITER ;

-- Generate order number trigger
DELIMITER $$
CREATE TRIGGER generate_order_number BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
    SET NEW.order_number = CONCAT('GC-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD((SELECT AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders'), 5, '0'));
END$$
DELIMITER ;

-- =========================================
-- CREATE VIEWS
-- =========================================

-- Product details view
CREATE VIEW product_details AS
SELECT 
    p.*,
    c.name AS category_name,
    c.slug AS category_slug,
    (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = TRUE LIMIT 1) AS primary_image,
    (SELECT AVG(rating) FROM reviews WHERE product_id = p.id AND status = 'approved') AS average_rating,
    (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND status = 'approved') AS review_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id;

-- Order summary view
CREATE VIEW order_summary AS
SELECT 
    o.*,
    u.full_name,
    u.email,
    u.phone,
    a.recipient_name,
    a.recipient_phone,
    a.street_address,
    a.city,
    a.state,
    COUNT(oi.id) AS total_items
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
LEFT JOIN addresses a ON o.address_id = a.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;