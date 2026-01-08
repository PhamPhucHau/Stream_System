package com.free4talk.domain.repository;

import com.free4talk.domain.model.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Chat Message Repository
 * 
 * Design Pattern: Repository Pattern
 * Memory Optimization:
 * - Pagination for large message lists
 * - TTL index support for auto-cleanup
 */
@Repository
public interface ChatMessageRepository extends MongoRepository<ChatMessage, String> {
    
    Page<ChatMessage> findByRoomIdOrderByTimestampDesc(String roomId, Pageable pageable);
    
    @Query("{ 'roomId': ?0, 'timestamp': { $gte: ?1 } }")
    List<ChatMessage> findRecentMessages(String roomId, LocalDateTime since);
    
    @Query("{ 'roomId': ?0, 'type': ?1 }")
    List<ChatMessage> findByRoomIdAndType(String roomId, ChatMessage.MessageType type);
    
    long countByRoomId(String roomId);
    
    void deleteByRoomId(String roomId);
}

