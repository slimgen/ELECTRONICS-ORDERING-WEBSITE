<?php
/**
 * Gadget Chamber Electronics
 * Authentication Controller
 */

namespace Controllers;

use Models\User;
use Utils\JWT;
use Utils\Validator;
use Core\Response;
use Core\Request;

class AuthController {
    private $userModel;
    
    public function __construct() {
        $this->userModel = new User();
    }
    
    /**
     * Register new user
     */
    public function register($request) {
        try {
            // Get POST data
            $data = $request->getBody();
            
            // Validate required fields
            $required_fields = ['full_name', 'email', 'password', 'phone'];
            foreach ($required_fields as $field) {
                if (!isset($data[$field]) || empty(trim($data[$field]))) {
                    return Response::error("$field is required", 400);
                }
            }
            
            // Sanitize inputs
            $full_name = Validator::sanitize($data['full_name']);
            $email = Validator::sanitize($data['email']);
            $phone = Validator::sanitize($data['phone']);
            $password = $data['password']; // Don't sanitize password
            
            // Validate email
            $email_validation = Validator::email($email);
            if (!$email_validation['valid']) {
                return Response::error($email_validation['message'], 400);
            }
            
            // Validate password
            $password_validation = Validator::password($password);
            if (!$password_validation['valid']) {
                return Response::error($password_validation['message'], 400);
            }
            
            // Validate phone
            $phone_validation = Validator::phone($phone);
            if (!$phone_validation['valid']) {
                return Response::error($phone_validation['message'], 400);
            }
            
            // Create user
            $user_data = [
                'full_name' => $full_name,
                'email' => $email,
                'phone' => $phone,
                'password' => $password
            ];
            
            $result = $this->userModel->create($user_data);
            
            if ($result['success']) {
                // Get created user
                $user = $this->userModel->findById($result['user_id']);
                
                // Generate token
                $token = JWT::generate([
                    'user_id' => $user['id'],
                    'email' => $user['email'],
                    'role' => $user['role_name']
                ]);
                
                // Remove password hash from response
                unset($user['password_hash']);
                
                return Response::success([
                    'user' => $user,
                    'token' => $token
                ], 'Registration successful! Welcome to Gadget Chamber!');
            }
            
            return Response::error($result['message'], 400);
            
        } catch (\Exception $e) {
            error_log("Register Error: " . $e->getMessage());
            return Response::error('Registration failed. Please try again.', 500);
        }
    }
    
    /**
     * Login user
     */
    public function login($request) {
        try {
            $data = $request->getBody();
            
            // Validate required fields
            if (!isset($data['email']) || !isset($data['password'])) {
                return Response::error('Email and password are required', 400);
            }
            
            $email = Validator::sanitize($data['email']);
            $password = $data['password'];
            
            // Find user by email
            $user = $this->userModel->findByEmail($email);
            
            if (!$user) {
                return Response::error('Invalid email or password', 401);
            }
            
            // Verify password
            if (!password_verify($password, $user['password_hash'])) {
                return Response::error('Invalid email or password', 401);
            }
            
            // Check user status
            if ($user['status'] !== 'active') {
                return Response::error('Your account is not active. Please contact support.', 403);
            }
            
            // Update last login
            $this->userModel->updateLastLogin($user['id']);
            
            // Generate token
            $token = JWT::generate([
                'user_id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role_name']
            ]);
            
            // Generate refresh token
            $refresh_token = JWT::generateRefreshToken($user['id']);
            
            // Remove sensitive data
            unset($user['password_hash']);
            
            return Response::success([
                'user' => $user,
                'token' => $token,
                'refresh_token' => $refresh_token
            ], 'Login successful! Welcome back!');
            
        } catch (\Exception $e) {
            error_log("Login Error: " . $e->getMessage());
            return Response::error('Login failed. Please try again.', 500);
        }
    }
    
    /**
     * Get current user
     */
    public function me($request) {
        try {
            $user_id = $request->user_id;
            $user = $this->userModel->findById($user_id);
            
            if (!$user) {
                return Response::error('User not found', 404);
            }
            
            unset($user['password_hash']);
            
            return Response::success(['user' => $user], 'User retrieved successfully');
            
        } catch (\Exception $e) {
            error_log("Get User Error: " . $e->getMessage());
            return Response::error('Failed to get user', 500);
        }
    }
    
    /**
     * Refresh token
     */
    public function refresh($request) {
        try {
            $data = $request->getBody();
            
            if (!isset($data['refresh_token'])) {
                return Response::error('Refresh token is required', 400);
            }
            
            $payload = JWT::verify($data['refresh_token']);
            
            if (!$payload || $payload['type'] !== 'refresh') {
                return Response::error('Invalid refresh token', 401);
            }
            
            $user = $this->userModel->findById($payload['user_id']);
            
            if (!$user) {
                return Response::error('User not found', 404);
            }
            
            $token = JWT::generate([
                'user_id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role_name']
            ]);
            
            return Response::success(['token' => $token], 'Token refreshed successfully');
            
        } catch (\Exception $e) {
            error_log("Refresh Token Error: " . $e->getMessage());
            return Response::error('Failed to refresh token', 500);
        }
    }
    
    /**
     * Logout
     */
    public function logout($request) {
        // JWT is stateless, so we just return success
        // Client should remove the token
        return Response::success(null, 'Logout successful');
    }
}
?>