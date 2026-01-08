package com.free4talk.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * User Domain Model
 * 
 * Design Pattern: Entity (Domain Model)
 * Memory Optimization: 
 * - Uses @Version for optimistic locking (reduces memory contention)
 * - Lazy loading of followers/following lists
 * - Indexed fields for fast queries
 */
@Document(collection = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    
    @Id
    private String id;
    
    @Indexed(unique = true)
    private String email;
    
    private String name;
    private String avatar;
    
    @Builder.Default
    private Boolean isVerified = false;
    
    @Builder.Default
    private UserRole role = UserRole.USER;
    
    @Indexed
    private String language;
    
    @Indexed
    private LanguageLevel level;
    
    @Builder.Default
    private List<String> followers = new ArrayList<>();
    
    @Builder.Default
    private List<String> following = new ArrayList<>();
    
    // Google OAuth fields
    private String googleId;
    private String googleEmail;
    
    @CreatedDate
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    private LocalDateTime updatedAt;
    
    @Version
    private Long version; // Optimistic locking
    
    public enum UserRole {
        USER, ADMIN, SUPPORTER
    }
    
    public enum LanguageLevel {
        ANY, BEGINNER, INTERMEDIATE, UPPER_INTERMEDIATE, ADVANCED
    }
    
    // Business logic methods
    public void addFollower(String userId) {
        if (!followers.contains(userId)) {
            followers.add(userId);
        }
    }
    
    public void removeFollower(String userId) {
        followers.remove(userId);
    }
    
    public void addFollowing(String userId) {
        if (!following.contains(userId)) {
            following.add(userId);
        }
    }
    
    public void removeFollowing(String userId) {
        following.remove(userId);
    }
    
    public boolean isAdmin() {
        return role == UserRole.ADMIN;
    }
    
    public boolean isSupporter() {
        return role == UserRole.SUPPORTER;
    }
}

