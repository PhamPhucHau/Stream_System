package com.free4talk.infrastructure.security;

import com.google.auth.oauth2.TokenVerifier;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Google ID Token Verifier
 * 
 * Design Pattern: Strategy Pattern
 * Verifies Google ID Token using Google's public keys
 * 
 * Flow:
 * 1. Frontend sends Google ID Token (JWT from Google)
 * 2. Backend verifies token signature with Google public keys
 * 3. Backend validates token claims (iss, aud, exp)
 * 4. Backend extracts user info from verified token
 */
@Component
@Slf4j
public class GoogleTokenVerifier {
    
    private final String clientId;
    
    public GoogleTokenVerifier(@Value("${spring.security.oauth2.client.registration.google.client-id}") String clientId) {
        this.clientId = clientId;
    }
    
    /**
     * Verify Google ID Token and extract user info
     * 
     * @param idToken Google ID Token (JWT string)
     * @return Map containing user info (sub, email, name, picture, etc.)
     * @throws RuntimeException if token is invalid
     */
    public Map<String, Object> extractUserInfo(String idToken) {
        try {
            // Verify token với Google public keys
            TokenVerifier verifier = TokenVerifier.newBuilder()
                    .setIssuer("https://accounts.google.com")
                    .setAudience(clientId)
                    .build();
            
            var verifiedToken = verifier.verify(idToken);
            
            // Extract claims từ verified token payload
            Map<String, Object> payload = verifiedToken.getPayload();
            Map<String, Object> claims = new HashMap<>();
            
            // Standard claims từ JWT payload
            String sub = (String) payload.getOrDefault("sub", "");
            String email = (String) payload.getOrDefault("email", "");
            Object emailVerifiedObj = payload.get("email_verified");
            Boolean emailVerified = emailVerifiedObj instanceof Boolean ? (Boolean) emailVerifiedObj : false;
            
            // Additional claims
            String name = (String) payload.getOrDefault("name", "");
            String picture = (String) payload.getOrDefault("picture", "");
            String locale = (String) payload.getOrDefault("locale", "en");
            
            claims.put("sub", sub);
            claims.put("email", email);
            claims.put("email_verified", emailVerified);
            claims.put("name", name);
            claims.put("picture", picture);
            claims.put("locale", locale);
            
            log.debug("Google ID Token verified successfully for user: {}", sub);
            return claims;
            
        } catch (Exception e) {
            log.error("Google ID Token verification error", e);
            throw new RuntimeException("Invalid Google ID Token: " + e.getMessage());
        }
    }
}

