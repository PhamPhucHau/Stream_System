// package com.free4talk.infrastructure.websocket;

// import com.free4talk.application.dto.ChatMessageDTO;
// import com.free4talk.application.service.ChatService;
// import com.free4talk.domain.model.ChatMessage;
// import lombok.RequiredArgsConstructor;
// import lombok.extern.slf4j.Slf4j;
// import org.springframework.messaging.handler.annotation.MessageMapping;
// import org.springframework.messaging.handler.annotation.Payload;
// import org.springframework.messaging.handler.annotation.SendTo;
// import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
// import org.springframework.stereotype.Controller;

// import java.util.Map;

// /**
//  * WebSocket Chat Controller
//  * 
//  * Design Pattern: Message Handler Pattern
//  * Handles real-time chat messages via WebSocket
//  */
// @Controller
// @RequiredArgsConstructor
// @Slf4j
// public class WebSocketChatController {
    
//     private final ChatService chatService;
    
//     @MessageMapping("/chat.sendMessage")
//     @SendTo("/topic/public")
//     public ChatMessageDTO sendMessage(@Payload Map<String, Object> payload,
//                                       SimpMessageHeaderAccessor headerAccessor) {
//         String roomId = (String) payload.get("roomId");
//         String userId = (String) payload.get("userId");
//         String userName = (String) payload.get("userName");
//         String userAvatar = (String) payload.get("userAvatar");
//         String content = (String) payload.get("content");
        
//         // Save message to database
//         ChatMessageDTO message = chatService.sendMessage(
//                 roomId, userId, userName, userAvatar, content, ChatMessage.MessageType.TEXT);
        
//         return message;
//     }
    
//     @MessageMapping("/chat.sendImage")
//     @SendTo("/topic/public")
//     public ChatMessageDTO sendImage(@Payload Map<String, Object> payload,
//                                     SimpMessageHeaderAccessor headerAccessor) {
//         String roomId = (String) payload.get("roomId");
//         String userId = (String) payload.get("userId");
//         String userName = (String) payload.get("userName");
//         String userAvatar = (String) payload.get("userAvatar");
//         String imageUrl = (String) payload.get("imageUrl");
        
//         ChatMessageDTO message = chatService.sendImageMessage(
//                 roomId, userId, userName, userAvatar, imageUrl);
        
//         return message;
//     }
    
//     @MessageMapping("/room.join")
//     @SendTo("/topic/room")
//     public Map<String, Object> joinRoom(@Payload Map<String, Object> payload) {
//         String roomId = (String) payload.get("roomId");
//         String userId = (String) payload.get("userId");
        
//         log.info("User {} joined room {}", userId, roomId);
        
//         return Map.of(
//                 "type", "USER_JOINED",
//                 "roomId", roomId,
//                 "userId", userId
//         );
//     }
    
//     @MessageMapping("/room.leave")
//     @SendTo("/topic/room")
//     public Map<String, Object> leaveRoom(@Payload Map<String, Object> payload) {
//         String roomId = (String) payload.get("roomId");
//         String userId = (String) payload.get("userId");
        
//         log.info("User {} left room {}", userId, roomId);
        
//         return Map.of(
//                 "type", "USER_LEFT",
//                 "roomId", roomId,
//                 "userId", userId
//         );
//     }
// }

