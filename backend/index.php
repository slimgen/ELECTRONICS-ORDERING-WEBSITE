<?php
/**
 * Gadget Chamber Electronics
 * Front Controller
 */

// Error reporting for development
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/logs/error.log');

// Create logs directory
if (!is_dir(__DIR__ . '/logs')) {
    mkdir(__DIR__ . '/logs', 0755, true);
}

// Create uploads directory
if (!is_dir(__DIR__ . '/uploads/products')) {
    mkdir(__DIR__ . '/uploads/products', 0755, true);
}

// Set timezone
date_default_timezone_set('Africa/Lagos');

// Autoloader
spl_autoload_register(function ($class) {
    $prefix = '';
    $base_dir = __DIR__ . '/';

    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        return;
    }

    $relative_class = substr($class, $len);
    $file = $base_dir . str_replace('\\', '/', $relative_class) . '.php';

    if (file_exists($file)) {
        require $file;
    }
});

// Load CORS
require_once __DIR__ . '/config/cors.php';
\Config\Cors::handle();

// Load JWT and Validator
require_once __DIR__ . '/utils/jwt.php';
require_once __DIR__ . '/utils/validator.php';

// Load Core
require_once __DIR__ . '/core/Router.php';
require_once __DIR__ . '/core/Request.php';
require_once __DIR__ . '/core/Response.php';
require_once __DIR__ . '/core/Middleware.php';

// Load Middleware
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';

// Initialize Router
$router = new \Core\Router();

// Load API routes
require_once __DIR__ . '/routes/api.php';

// Dispatch request
try {
    $router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
}
catch (Exception $e) {
    error_log("Router Error: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Internal Server Error',
        'error' => $e->getMessage()
    ]);
}
?>