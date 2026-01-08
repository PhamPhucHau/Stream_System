package com.free4talk.application.dto;

import com.free4talk.domain.model.ChatMessage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Chat Message DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDTO {
    private String id;
    private String roomId;
    private String userId;
    private String userName;
    private String userAvatar;
    private String content;
    private ChatMessage.MessageType type;
    private String imageUrl;
    private LocalDateTime timestamp;
}

