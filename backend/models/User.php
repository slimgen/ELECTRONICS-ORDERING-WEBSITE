<?php
/**
 * Gadget Chamber Electronics
 * User Model
 */

namespace Models;

use PDO;
use Config\Database;
use Utils\JWT;
use Utils\Validator;

class User {
    private $conn;
    private $table = 'users';
    
    public $id;
    public $role_id;
    public $full_name;
    public $email;
    public $phone;
    public $password_hash;
    public $avatar;
    public $email_verified;
    public $status;
    public $last_login;
    public $created_at;
    public $updated_at;
    
    public function __construct() {
        $this->conn = Database::getInstance()->getConnection();
    }
    
    /**
     * Find user by email
     */
    public function findByEmail($email) {
        $query = "SELECT u.*, r.name as role_name 
                  FROM {$this->table} u 
                  LEFT JOIN roles r ON u.role_id = r.id 
                  WHERE u.email = :email";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    /**
     * Find user by ID
     */
    public function findById($id) {
        $query = "SELECT u.*, r