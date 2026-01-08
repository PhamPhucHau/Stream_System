package com.free4talk.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * Follow Relationship Domain Model
 * 
 * Design Pattern: Entity (Domain Model)
 * Memory Optimization:
 * - Compound index for fast lookups
 * - Separate collection for better normalization
 */
@Document(collection = "follows")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@CompoundIndex(name = "follower_following_idx", def = "{'followerId': 1, 'followingId': 1}", unique = true)
public class Follow {
    
    @Id
    private String id;
    
    private String followerId; // User who follows
    private String followingId; // User being followed
    
    @CreatedDate
    private LocalDateTime createdAt;
}

