package com.free4talk.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.free4talk.domain.model.User.LanguageLevel;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Room Domain Model
 * 
 * Design Pattern: Entity (Domain Model)
 * Memory Optimization:
 * - Uses Set for participants to avoid duplicates
 * - Indexed fields for fast queries
 * - Version field for optimistic locking
 */
@Document(collection = "rooms")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Room {
    
    @Id
    private String id;
    
    private String name;
    private String description;
    
    @Indexed
    private List<String> languages;
    
    @Indexed
    private LanguageLevel level;
    
    private Integer maxParticipants;
    
    @Builder.Default
    private Set<String> participants = new HashSet<>();
    
    @Indexed
    private String ownerId;
    
    private RoomPermissions permissions;
    
    @Indexed
    private String infoHash; // For P2P torrent
    
    @CreatedDate
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    private LocalDateTime updatedAt;
    
    @Version
    private Long version;
    
    // Business logic methods
    public boolean isFull() {
        return participants.size() >= maxParticipants;
    }
    
    public boolean canJoin() {
        return !isFull();
    }
    
    public boolean addParticipant(String userId) {
        if (isFull()) {
            return false;
        }
        return participants.add(userId);
    }
    
    public boolean removeParticipant(String userId) {
        return participants.remove(userId);
    }
    
    public boolean isOwner(String userId) {
        return ownerId.equals(userId);
    }
    
    public int getCurrentParticipants() {
        return participants.size();
    }
    
    /**
     * Room Permissions - Value Object Pattern
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomPermissions {
        @Builder.Default
        private Boolean allowMic = true;
        
        @Builder.Default
        private Boolean allowScreenShare = true;
        
        @Builder.Default
        private Boolean allowChat = true;
        
        @Builder.Default
        private Boolean allowImageUpload = true;
    }
}

