<?php
/**
 * Gadget Chamber Electronics
 * User Model
 */

namespace Models;

use PDO;
use PDOException;
use Config\Database;
use Utils\Password;
use Utils\Validator;

class User {
    private $conn;
    private $table = 'users';
    
    public function __construct() {
        $this->conn = Database::getInstance()->getConnection();
    }
    
    /**
     * Create new user
     */
    public function create($data) {
        try {
            // Check if email exists
            if ($this->findByEmail($data['email'])) {
                return [
                    'success' => false,
                    'message' => 'Email already registered'
                ];
            }
            
            // Hash password
            $password_hash = password_hash($data['password'], PASSWORD_BCRYPT, ['cost' => 12]);
            
            // Get customer role ID (default role = 2 for customer)
            $role_id = 2;
            
            $query = "INSERT INTO {$this->table} 
                      (role_id, full_name, email, phone, password_hash, email_verified, status) 
                      VALUES 
                      (:role_id, :full_name, :email, :phone, :password_hash, 1, 'active')";
            
            $stmt = $this->conn->prepare($query);
            
            $stmt->bindParam(':role_id', $role_id);
            $stmt->bindParam(':full_name', $data['full_name']);
            $stmt->bindParam(':email', $data['email']);
            $stmt->bindParam(':phone', $data['phone']);
            $stmt->bindParam(':password_hash', $password_hash);
            
            if ($stmt->execute()) {
                $user_id = $this->conn->lastInsertId();
                
                // Create cart for user
                $this->createCart($user_id);
                
                // Log activity
                $this->logActivity($user_id, 'register', 'User registered successfully');
                
                return [
                    'success' => true,
                    'message' => 'User created successfully',
                    'user_id' => $user_id
                ];
            }
            
            return [
                'success' => false,
                'message' => 'Failed to create user'
            ];
            
        } catch (PDOException $e) {
            error_log("User Create Error: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Database error occurred'
            ];
        }
    }
    
    /**
     * Find user by email
     */
    public function findByEmail($email) {
        $query = "SELECT u.*, r.name as role_name 
                  FROM {$this->table} u 
                  LEFT JOIN roles r ON u.role_id = r.id 
                  WHERE u.email = :email 
                  LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    /**
     * Find user by ID
     */
    public function findById($id) {
        $query = "SELECT u.*, r.name as role_name 
                  FROM {$this->table} u 
                  LEFT JOIN roles r ON u.role_id = r.id 
                  WHERE u.id = :id 
                  LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    /**
     * Update last login
     */
    public function updateLastLogin($user_id) {
        $query = "UPDATE {$this->table} SET last_login = NOW() WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $user_id);
        return $stmt->execute();
    }
    
    /**
     * Create cart for user
     */
    private function createCart($user_id) {
        $query = "INSERT INTO carts (user_id, total_items, total_amount) VALUES (:user_id, 0, 0)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }
    
    /**
     * Log user activity
     */
    private function logActivity($user_id, $action, $description) {
        $query = "INSERT INTO activity_logs (user_id, action, description, ip_address, user_agent) 
                  VALUES (:user_id, :action, :description, :ip_address, :user_agent)";
        
        $ip_address = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
        $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown';
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':action', $action);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':ip_address', $ip_address);
        $stmt->bindParam(':user_agent', $user_agent);
        
        return $stmt->execute();
    }
    
    /**
     * Get user addresses
     */
    public function getAddresses($user_id) {
        $query = "SELECT * FROM addresses WHERE user_id = :user_id ORDER BY is_default DESC, created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /**
     * Add user address
     */
    public function addAddress($user_id, $data) {
        // If this is default address, remove default from others
        if (isset($data['is_default']) && $data['is_default']) {
            $this->resetDefaultAddress($user_id);
        }
        
        $query = "INSERT INTO addresses 
                  (user_id, address_type, recipient_name, recipient_phone, street_address, city, state, is_default) 
                  VALUES 
                  (:user_id, :address_type, :recipient_name, :recipient_phone, :street_address, :city, :state, :is_default)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':address_type', $data['address_type']);
        $stmt->bindParam(':recipient_name', $data['recipient_name']);
        $stmt->bindParam(':recipient_phone', $data['recipient_phone']);
        $stmt->bindParam(':street_address', $data['street_address']);
        $stmt->bindParam(':city', $data['city']);
        $stmt->bindParam(':state', $data['state']);
        $stmt->bindParam(':is_default', $data['is_default']);
        
        return $stmt->execute();
    }
    
    /**
     * Reset default address
     */
    private function resetDefaultAddress($user_id) {
        $query = "UPDATE addresses SET is_default = 0 WHERE user_id = :user_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }
}
?>