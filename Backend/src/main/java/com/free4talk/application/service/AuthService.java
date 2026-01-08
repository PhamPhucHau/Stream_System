package com.free4talk.application.service;

import com.free4talk.application.dto.UserDTO;
import com.free4talk.domain.model.User;
import com.free4talk.domain.repository.UserRepository;
import com.free4talk.infrastructure.security.GoogleTokenVerifier;
import com.free4talk.infrastructure.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Authentication Service
 * 
 * Design Pattern: Service Pattern + Strategy Pattern (OAuth providers)
 * Handles Google OAuth authentication with proper token verification
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;
    private final GoogleTokenVerifier googleTokenVerifier;
    
    /**
     * Authenticate with Google OAuth
     * Flow chuẩn:
     * 1. Verify Google ID Token với Google public keys
     * 2. Extract user info từ verified token
     * 3. Find or create user trong database
     * 4. Generate JWT token của hệ thống
     * 
     * Strategy Pattern: Can be extended for other OAuth providers
     */
    @Transactional
    public Map<String, Object> authenticateWithGoogle(String idToken) {
        // Step 1: Verify Google ID Token với Google
        Map<String, Object> googleUserInfo = googleTokenVerifier.extractUserInfo(idToken);
        
        // Step 2: Extract user info từ verified token
        String googleId = (String) googleUserInfo.get("sub");
        String email = (String) googleUserInfo.get("email");
        String name = (String) googleUserInfo.get("name");
        String picture = (String) googleUserInfo.get("picture");
        
        // Step 3: Find or create user
        User user = userRepository.findByGoogleId(googleId)
                .orElseGet(() -> createUserFromGoogle(googleId, email, name, picture));
        
        // Update user info if changed
        if (!user.getName().equals(name) || !user.getAvatar().equals(picture)) {
            user.setName(name);
            user.setAvatar(picture);
            user = userRepository.save(user);
        }
        
        // Step 4: Generate JWT token của hệ thống
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        
        UserDTO userDTO = userService.getUserById(user.getId());
        
        log.info("User authenticated with Google (verified): {}", user.getId());
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("token", token);
        result.put("user", userDTO);
        return result;
    }
    
    /**
     * Factory method to create user from Google OAuth
     */
    private User createUserFromGoogle(String googleId, String email, String name, String picture) {
        User user = User.builder()
                .id(UUID.randomUUID().toString())
                .googleId(googleId)
                .googleEmail(email)
                .email(email)
                .name(name)
                .avatar(picture != null ? picture : "")
                .isVerified(true) // Google verified
                .role(User.UserRole.USER)
                .language("en") // Default
                .level(User.LanguageLevel.INTERMEDIATE) // Default
                .build();
        
        return userRepository.save(user);
    }
    
    @Transactional(readOnly = true)
    public UserDTO verifyToken(String token) {
        if (!jwtTokenProvider.validateToken(token)) {
            throw new RuntimeException("Invalid token");
        }
        
        String userId = jwtTokenProvider.getUserIdFromToken(token);
        return userService.getUserById(userId);
    }
    
    public String refreshToken(String userId, String email) {
        // Generate new token with extended expiration
        return jwtTokenProvider.generateToken(userId, email);
    }
}

