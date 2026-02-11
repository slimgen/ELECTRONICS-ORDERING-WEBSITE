<?php
/**
 * Gadget Chamber Electronics
 * API Routes
 */

use Controllers\AuthController;
use Controllers\ProductController;
use Controllers\CartController;
use Controllers\OrderController;
use Controllers\PaymentController;
use Middleware\AuthMiddleware;
use Middleware\RoleMiddleware;

// Public routes (no authentication required)
$router->post('/api/register', function($request) {
    $controller = new AuthController();
    return $controller->register($request);
});

$router->post('/api/login', function($request) {
    $controller = new AuthController();
    return $controller->login($request);
});

$router->post('/api/refresh', function($request) {
    $controller = new AuthController();
    return $controller->refresh($request);
});

// Product routes (public)
$router->get('/api/products', function($request) {
    $controller = new ProductController();
    return $controller->getAll($request);
});

$router->get('/api/products/:id', function($request, $id) {
    $controller = new ProductController();
    return $controller->getById($request, $id);
});

$router->get('/api/products/category/:slug', function($request, $slug) {
    $controller = new ProductController();
    return $controller->getByCategory($request, $slug);
});

$router->get('/api/products/featured', function($request) {
    $controller = new ProductController();
    return $controller->getFeatured($request);
});

$router->get('/api/categories', function($request) {
    $controller = new ProductController();
    return $controller->getCategories($request);
});

// Protected routes (require authentication)
$router->get('/api/user', function($request) {
    $controller = new AuthController();
    return $controller->me($request);
})->addMiddleware(new AuthMiddleware());

$router->post('/api/logout', function($request) {
    $controller = new AuthController();
    return $controller->logout($request);
})->addMiddleware(new AuthMiddleware());

// Cart routes (protected)
$router->get('/api/cart', function($request) {
    $controller = new CartController();
    return $controller->getCart($request);
})->addMiddleware(new AuthMiddleware());

$router->post('/api/cart/add', function($request) {
    $controller = new CartController();
    return $controller->addToCart($request);
})->addMiddleware(new AuthMiddleware());

$router->put('/api/cart/update/:id', function($request, $id) {
    $controller = new CartController();
    return $controller->updateCartItem($request, $id);
})->addMiddleware(new AuthMiddleware());

$router->delete('/api/cart/remove/:id', function($request, $id) {
    $controller = new CartController();
    return $controller->removeFromCart($request, $id);
})->addMiddleware(new AuthMiddleware());

$router->delete('/api/cart/clear', function($request) {
    $controller = new CartController();
    return $controller->clearCart($request);
})->addMiddleware(new AuthMiddleware());

// Order routes (protected)
$router->post('/api/orders', function($request) {
    $controller = new OrderController();
    return $controller->create($request);
})->addMiddleware(new AuthMiddleware());

$router->get('/api/orders', function($request) {
    $controller = new OrderController();
    return $controller->getUserOrders($request);
})->addMiddleware(new AuthMiddleware());

$router->get('/api/orders/:id', function($request, $id) {
    $controller = new OrderController();
    return $controller->getById($request, $id);
})->addMiddleware(new AuthMiddleware());

// Payment routes (protected)
$router->post('/api/payments/process', function($request) {
    $controller = new PaymentController();
    return $controller->processPayment($request);
})->addMiddleware(new AuthMiddleware());

$router->get('/api/payments/:order_id', function($request, $order_id) {
    $controller = new PaymentController();
    return $controller->getPaymentStatus($request, $order_id);
})->addMiddleware(new AuthMiddleware());

// Admin routes (require admin role)
$router->post('/api/admin/products', function($request) {
    $controller = new ProductController();
    return $controller->create($request);
})->addMiddleware(new AuthMiddleware())->addMiddleware(new RoleMiddleware(['admin']));

$router->put('/api/admin/products/:id', function($request, $id) {
    $controller = new ProductController();
    return $controller->update($request, $id);
})->addMiddleware(new AuthMiddleware())->addMiddleware(new RoleMiddleware(['admin']));

$router->delete('/api/admin/products/:id', function($request, $id) {
    $controller = new ProductController();
    return $controller->delete($request, $id);
})->addMiddleware(new AuthMiddleware())->addMiddleware(new RoleMiddleware(['admin']));

// Test route
$router->get('/api/test', function() {
    return json_encode([
        'success' => true,
        'message' => 'Gadget Chamber API is working!',
        'timestamp' => time()
    ]);
});
?>