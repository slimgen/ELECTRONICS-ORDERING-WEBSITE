<?php
/**
 * Gadget Chamber Electronics
 * Request Handler
 */

namespace Core;

class Request {
    
    /**
     * Get request method
     */
    public function getMethod() {
        return $_SERVER['REQUEST_METHOD'];
    }
    
    /**
     * Get request URI
     */
    public function getUri() {
        $uri = $_SERVER['REQUEST_URI'];
        
        // Remove query string
        if (strpos($uri, '?') !== false) {
            $uri = substr($uri, 0, strpos($uri, '?'));
        }
        
        return $uri;
    }
    
    /**
     * Get request body
     */
    public function getBody() {
        $data = [];
        
        if ($this->getMethod() === 'GET') {
            return $_GET;
        }
        
        // Get raw input
        $input = file_get_contents('php://input');
        
        // Try to parse JSON
        if (!empty($input)) {
            $json = json_decode($input, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $data = $json;
            } else {
                // Parse form data
                parse_str($input, $data);
            }
        }
        
        // Merge with POST data
        if (!empty($_POST)) {
            $data = array_merge($data, $_POST);
        }
        
        return $data;
    }
    
    /**
     * Get query parameters
     */
    public function getQuery() {
        return $_GET;
    }
    
    /**
     * Get uploaded files
     */
    public function getFiles() {
        return $_FILES;
    }
    
    /**
     * Get header
     */
    public function getHeader($name) {
        $headers = getallheaders();
        return $headers[$name] ?? null;
    }
    
    /**
     * Check if request is AJAX
     */
    public function isAjax() {
        return strtolower($this->getHeader('X-Requested-With')) === 'xmlhttprequest';
    }
    
    /**
     * Get client IP
     */
    public function getClientIp() {
        $ipaddress = '';
        
        if (isset($_SERVER['HTTP_CLIENT_IP']))
            $ipaddress = $_SERVER['HTTP_CLIENT_IP'];
        else if(isset($_SERVER['HTTP_X_FORWARDED_FOR']))
            $ipaddress = $_SERVER['HTTP_X_FORWARDED_FOR'];
        else if(isset($_SERVER['HTTP_X_FORWARDED']))
            $ipaddress = $_SERVER['HTTP_X_FORWARDED'];
        else if(isset($_SERVER['HTTP_FORWARDED_FOR']))
            $ipaddress = $_SERVER['HTTP_FORWARDED_FOR'];
        else if(isset($_SERVER['HTTP_FORWARDED']))
            $ipaddress = $_SERVER['HTTP_FORWARDED'];
        else if(isset($_SERVER['REMOTE_ADDR']))
            $ipaddress = $_SERVER['REMOTE_ADDR'];
        else
            $ipaddress = '0.0.0.0';
            
        return $ipaddress;
    }
}
?>