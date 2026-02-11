<?php
/**
 * Gadget Chamber Electronics
 * Validator Utility
 */

namespace Utils;

class Validator {
    
    /**
     * Validate email
     */
    public static function email($email) {
        if (empty($email)) {
            return ['valid' => false, 'message' => 'Email is required'];
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['valid' => false, 'message' => 'Invalid email format'];
        }
        
        return ['valid' => true, 'message' => ''];
    }
    
    /**
     * Validate password
     */
    public static function password($password) {
        if (empty($password)) {
            return ['valid' => false, 'message' => 'Password is required'];
        }
        
        if (strlen($password) < 8) {
            return ['valid' => false, 'message' => 'Password must be at least 8 characters'];
        }
        
        if (!preg_match('/[A-Z]/', $password)) {
            return ['valid' => false, 'message' => 'Password must contain at least one uppercase letter'];
        }
        
        if (!preg_match('/[a-z]/', $password)) {
            return ['valid' => false, 'message' => 'Password must contain at least one lowercase letter'];
        }
        
        if (!preg_match('/[0-9]/', $password)) {
            return ['valid' => false, 'message' => 'Password must contain at least one number'];
        }
        
        return ['valid' => true, 'message' => ''];
    }
    
    /**
     * Validate phone
     */
    public static function phone($phone) {
        if (empty($phone)) {
            return ['valid' => false, 'message' => 'Phone number is required'];
        }
        
        // Nigerian phone numbers
        if (!preg_match('/^[0-9]{11}$/', $phone) && !preg_match('/^\+234[0-9]{10}$/', $phone)) {
            return ['valid' => false, 'message' => 'Invalid phone number format'];
        }
        
        return ['valid' => true, 'message' => ''];
    }
    
    /**
     * Validate required field
     */
    public static function required($value, $fieldName) {
        if (empty(trim($value))) {
            return ['valid' => false, 'message' => "$fieldName is required"];
        }
        return ['valid' => true, 'message' => ''];
    }
    
    /**
     * Sanitize input
     */
    public static function sanitize($input) {
        $input = trim($input);
        $input = stripslashes($input);
        $input = htmlspecialchars($input, ENT_QUOTES, 'UTF-8');
        return $input;
    }
}
?>