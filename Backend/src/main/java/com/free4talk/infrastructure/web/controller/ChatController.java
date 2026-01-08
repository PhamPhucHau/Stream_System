package com.free4talk.infrastructure.web.controller;

import com.free4talk.application.dto.ChatMessageDTO;
import com.free4talk.application.service.ChatService;
import com.free4talk.domain.model.ChatMessage;
import com.free4talk.infrastructure.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Chat Controller
 */
@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
@Slf4j
public class ChatController {
    
    private final ChatService chatService;
    
    @PostMapping("/{roomId}/message")
    public ResponseEntity<Map<String, Object>> sendMessage(
            @PathVariable String roomId,
            @CurrentUser String userId,
            @RequestBody Map<String, String> request) {
        try {
            String content = request.get("content");
            String userName = request.getOrDefault("userName", "");
            String userAvatar = request.getOrDefault("userAvatar", "");
            
            ChatMessageDTO message = chatService.sendMessage(
                    roomId, userId, userName, userAvatar, content, ChatMessage.MessageType.TEXT);
            
            return ResponseEntity.ok(Map.of("success", true, "data", message));
        } catch (Exception e) {
            log.error("Send message error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{roomId}/image")
    public ResponseEntity<Map<String, Object>> sendImage(
            @PathVariable String roomId,
            @CurrentUser String userId,
            @RequestBody Map<String, String> request) {
        try {
            String imageUrl = request.get("imageUrl");
            String userName = request.getOrDefault("userName", "");
            String userAvatar = request.getOrDefault("userAvatar", "");
            
            ChatMessageDTO message = chatService.sendImageMessage(
                    roomId, userId, userName, userAvatar, imageUrl);
            
            return ResponseEntity.ok(Map.of("success", true, "data", message));
        } catch (Exception e) {
            log.error("Send image error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/{roomId}/history")
    public ResponseEntity<Map<String, Object>> getMessageHistory(
            @PathVariable String roomId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        try {
            Page<ChatMessageDTO> messages = chatService.getMessageHistory(roomId, page, size);
            return ResponseEntity.ok(Map.of("success", true, "data", messages.getContent()));
        } catch (Exception e) {
            log.error("Get message history error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}

