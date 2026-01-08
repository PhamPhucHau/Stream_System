package com.free4talk.infrastructure.web.controller;

import com.free4talk.application.dto.UserDTO;
import com.free4talk.application.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Authentication Controller
 * 
 * Design Pattern: MVC Controller Pattern
 */
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {
    
    private final AuthService authService;
    
    /**
     * Authenticate with Google OAuth
     * 
     * Flow chuẩn:
     * 1. Frontend gửi Google ID Token (JWT từ Google)
     * 2. Backend verify token với Google public keys
     * 3. Backend extract user info từ verified token
     * 4. Backend tạo JWT của hệ thống
     * 
     * @param request Body chứa "idToken": "eyJhbGciOiJSUzI1NiIs..."
     */
    @PostMapping("/google")
    public ResponseEntity<Map<String, Object>> authenticateWithGoogle(@RequestBody Map<String, Object> request) {
        try {
            String idToken = (String) request.get("idToken");
            
            if (idToken == null || idToken.isEmpty()) {
                throw new IllegalArgumentException("Google ID Token is required");
            }
            
            // Verify Google ID Token và authenticate
            Map<String, Object> response = authService.authenticateWithGoogle(idToken);
            
            // Transform to match frontend expected format: {success, data: {token, user}}
            Map<String, Object> data = new HashMap<>();
            data.put("token", response.get("token"));
            data.put("user", response.get("user"));
            
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("data", data);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Google authentication error", e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
    
    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyToken(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "");
            UserDTO user = authService.verifyToken(token);
            return ResponseEntity.ok(Map.of("success", true, "data", user));
        } catch (Exception e) {
            log.error("Token verification error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout() {
        // In stateless JWT, logout is handled client-side by removing token
        // But we can add token blacklisting here if needed
        return ResponseEntity.ok(Map.of("success", true, "message", "Logged out successfully"));
    }
    
    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refreshToken(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "");
            // Verify current token and get user
            UserDTO user = authService.verifyToken(token);
            if (user != null && user.getId() != null) {
                // Generate new token with extended expiration
                String newToken = authService.refreshToken(user.getId(), user.getEmail());
                Map<String, Object> data = new HashMap<>();
                data.put("token", newToken);
                
                Map<String, Object> result = new HashMap<>();
                result.put("success", true);
                result.put("data", data);
                return ResponseEntity.ok(result);
            }
            throw new RuntimeException("Invalid token");
        } catch (Exception e) {
            log.error("Token refresh error", e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}

