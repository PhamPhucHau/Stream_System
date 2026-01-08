package com.free4talk.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * Chat Message Domain Model
 * 
 * Design Pattern: Entity (Domain Model)
 * Memory Optimization:
 * - Indexed roomId for fast queries
 * - TTL index for automatic cleanup (optional)
 * - Separate collection for better performance
 */
@Document(collection = "chat_messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    
    @Id
    private String id;
    
    @Indexed
    private String roomId;
    
    @Indexed
    private String userId;
    
    private String userName;
    private String userAvatar;
    
    private String content;
    
    @Indexed
    private MessageType type;
    
    private String imageUrl; // For image messages
    
    @CreatedDate
    private LocalDateTime timestamp;
    
    public enum MessageType {
        TEXT, IMAGE, SYSTEM
    }
}

