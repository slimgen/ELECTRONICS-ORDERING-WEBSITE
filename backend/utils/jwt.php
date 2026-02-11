<?php
/**
 * Gadget Chamber Electronics
 * JWT Handler
 */

namespace Utils;

use Exception;

class JWT
{
    private static $secret_key = 'gadget_chamber_electronics_secret_key_2024_secure_encryption';
    private static $algorithm = 'HS256';
    private static $expiry_time = 86400; // 24 hours
    private static $refresh_expiry = 604800; // 7 days

    /**
     * Generate JWT token
     */
    public static function generate($payload, $expiry = null)
    {
        $header = json_encode([
            'typ' => 'JWT',
            'alg' => self::$algorithm
        ]);

        $payload['iat'] = time();
        $payload['exp'] = time() + ($expiry ?? self::$expiry_time);
        $payload['jti'] = self::generateJti();

        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));

        $signature = self::sign($base64UrlHeader . '.' . $base64UrlPayload);
        $base64UrlSignature = self::base64UrlEncode($signature);

        return $base64UrlHeader . '.' . $base64UrlPayload . '.' . $base64UrlSignature;
    }

    /**
     * Generate refresh token
     */
    public static function generateRefreshToken($user_id)
    {
        $payload = [
            'user_id' => $user_id,
            'type' => 'refresh',
            'exp' => time() + self::$refresh_expiry
        ];

        return self::generate($payload, self::$refresh_expiry);
    }

    /**
     * Verify and decode token
     */
    public static function verify($token)
    {
        try {
            $parts = explode('.', $token);
            if (count($parts) !== 3) {
                return false;
            }

            list($base64UrlHeader, $base64UrlPayload, $base64UrlSignature) = $parts;

            $signature = self::base64UrlDecode($base64UrlSignature);
            $expectedSignature = self::sign($base64UrlHeader . '.' . $base64UrlPayload);

            if (!hash_equals($expectedSignature, $signature)) {
                return false;
            }

            $payload = json_decode(self::base64UrlDecode($base64UrlPayload), true);

            // Check expiry
            if (isset($payload['exp']) && $payload['exp'] < time()) {
                return false;
            }

            return $payload;

        }
        catch (Exception $e) {
            error_log("JWT Verification Error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Decode token without verification
     */
    public static function decode($token)
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        $payload = json_decode(self::base64UrlDecode($parts[1]), true);
        return $payload;
    }

    /**
     * Create signature
     */
    private static function sign($data)
    {
        return hash_hmac('sha256', $data, self::$secret_key, true);
    }

    /**
     * Base64URL encode
     */
    private static function base64UrlEncode($data)
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    /**
     * Base64URL decode
     */
    private static function base64UrlDecode($data)
    {
        return base64_decode(strtr($data, '-_', '+/'));
    }

    /**
     * Generate unique JWT ID
     */
    private static function generateJti()
    {
        return bin2hex(random_bytes(16));
    }

    /**
     * Get authorization header
     */
    public static function getBearerToken()
    {
        $headers = getallheaders();

        if (isset($headers['Authorization'])) {
            if (preg_match('/Bearer\s(\S+)/', $headers['Authorization'], $matches)) {
                return $matches[1];
            }
        }

        return null;
    }

    /**
     * Get token from request
     */
    public static function getTokenFromRequest()
    {
        // Check Authorization header first
        $token = self::getBearerToken();
        if ($token) {
            return $token;
        }

        // Check POST
        if (isset($_POST['token'])) {
            return $_POST['token'];
        }

        // Check GET
        if (isset($_GET['token'])) {
            return $_GET['token'];
        }

        return null;
    }
}
?>