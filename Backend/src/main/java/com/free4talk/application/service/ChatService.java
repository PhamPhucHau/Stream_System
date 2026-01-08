package com.free4talk.application.service;

import com.free4talk.application.dto.ChatMessageDTO;
import com.free4talk.application.mapper.ChatMessageMapper;
import com.free4talk.domain.model.ChatMessage;
import com.free4talk.domain.repository.ChatMessageRepository;
import com.free4talk.domain.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Chat Service
 * 
 * Design Pattern: Service Pattern
 * Memory Optimization:
 * - Pagination for message history
 * - DTOs to avoid loading unnecessary data
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {
    
    private final ChatMessageRepository chatMessageRepository;
    private final RoomRepository roomRepository;
    private final ChatMessageMapper chatMessageMapper;
    
    @Transactional
    public ChatMessageDTO sendMessage(String roomId, String userId, String userName, 
                                     String userAvatar, String content, ChatMessage.MessageType type) {
        // Validate room exists and user is participant
        roomRepository.findRoomWithParticipant(roomId, userId)
                .orElseThrow(() -> new RuntimeException("Room not found or user not in room"));
        
        ChatMessage message = ChatMessage.builder()
                .id(UUID.randomUUID().toString())
                .roomId(roomId)
                .userId(userId)
                .userName(userName)
                .userAvatar(userAvatar)
                .content(content)
                .type(type)
                .build();
        
        ChatMessage savedMessage = chatMessageRepository.save(message);
        log.debug("Message sent in room {} by user {}", roomId, userId);
        
        return chatMessageMapper.toDTO(savedMessage);
    }
    
    @Transactional
    public ChatMessageDTO sendImageMessage(String roomId, String userId, String userName,
                                          String userAvatar, String imageUrl) {
        return sendMessage(roomId, userId, userName, userAvatar, imageUrl, ChatMessage.MessageType.IMAGE);
    }
    
    @Transactional(readOnly = true)
    public Page<ChatMessageDTO> getMessageHistory(String roomId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ChatMessage> messages = chatMessageRepository.findByRoomIdOrderByTimestampDesc(roomId, pageable);
        return messages.map(chatMessageMapper::toDTO);
    }
    
    @Transactional(readOnly = true)
    public List<ChatMessageDTO> getRecentMessages(String roomId, int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        Page<ChatMessage> messages = chatMessageRepository.findByRoomIdOrderByTimestampDesc(roomId, pageable);
        return messages.getContent().stream()
                .map(chatMessageMapper::toDTO)
                .collect(Collectors.toList());
    }
}

