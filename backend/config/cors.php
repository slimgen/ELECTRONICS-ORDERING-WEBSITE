<?php
/**
 * Gadget Chamber Electronics
 * CORS Configuration
 */

namespace Config;

class Cors
{

    public static function handle()
    {
        // Allow from any origin (update in production)
        $allowed_origins = [
            'http://localhost',
            'http://localhost:3000',
            'http://localhost:5500',
            'http://127.0.0.1',
            'http://127.0.0.1:5500',
            'http://localhost/gadget-chamber',
            'http://localhost/gadget-chamber/frontend'
        ];

        if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins)) {
            header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
        }
        else {
            header("Access-Control-Allow-Origin: http://localhost");
        }

        // Set CORS headers
        header("Access-Control-Allow-Credentials: true");
        header("Access-Control-Max-Age: 86400"); // 24 hours cache
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Auth-Token");
        header("Content-Type: application/json; charset=utf-8");

        // Handle preflight requests
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit();
        }
    }
}
?>