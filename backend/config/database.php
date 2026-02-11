<?php
/**
 * Gadget Chamber Electronics
 * Database Configuration
 */

namespace Config;

use PDO;
use PDOException;
use Exception;

class Database
{
    private static $instance = null;
    private $conn;

    // Database credentials
    private $host = 'localhost';
    private $db_name = 'gadget_chamber_db';
    private $username = 'root';
    private $password = '';
    private $charset = 'utf8mb4';

    private function __construct()
    {
        try {
            $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset={$this->charset}";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_PERSISTENT => true
            ];

            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        }
        catch (PDOException $e) {
            error_log("Database Connection Error: " . $e->getMessage());
            throw new Exception("Database connection failed. Please try again later.");
        }
    }

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection()
    {
        return $this->conn;
    }

    // Prevent cloning
    private function __clone()
    {
    }

    // Prevent unserialize
    public function __wakeup()
    {
        throw new Exception("Cannot unserialize singleton");
    }

    // Test connection
    public function testConnection()
    {
        try {
            $this->conn->query("SELECT 1");
            return true;
        }
        catch (PDOException $e) {
            return false;
        }
    }

    // Begin transaction
    public function beginTransaction()
    {
        return $this->conn->beginTransaction();
    }

    // Commit transaction
    public function commit()
    {
        return $this->conn->commit();
    }

    // Rollback transaction
    public function rollback()
    {
        return $this->conn->rollback();
    }

    // Get last insert ID
    public function lastInsertId()
    {
        return $this->conn->lastInsertId();
    }
}
?>