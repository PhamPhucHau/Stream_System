package com.free4talk.infrastructure.websocket;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

/**
 * WebSocket Streaming Controller
 * 
 * Design Pattern: Message Handler Pattern
 * Handles P2P signaling for WebRTC connections
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class StreamingController {
    
    private final SimpMessagingTemplate messagingTemplate;
    
    @MessageMapping("/stream.offer")
    public void handleOffer(@Payload Map<String, Object> payload) {
        String peerId = (String) payload.get("peerId");
        String roomId = (String) payload.get("roomId");
        
        // Forward offer to target peer
        messagingTemplate.convertAndSendToUser(peerId, "/queue/stream.offer", payload);
        log.debug("Stream offer forwarded to peer: {}", peerId);
    }
    
    @MessageMapping("/stream.answer")
    public void handleAnswer(@Payload Map<String, Object> payload) {
        String peerId = (String) payload.get("peerId");
        
        // Forward answer to target peer
        messagingTemplate.convertAndSendToUser(peerId, "/queue/stream.answer", payload);
        log.debug("Stream answer forwarded to peer: {}", peerId);
    }
    
    @MessageMapping("/stream.ice-candidate")
    public void handleIceCandidate(@Payload Map<String, Object> payload) {
        String peerId = (String) payload.get("peerId");
        
        // Forward ICE candidate to target peer
        messagingTemplate.convertAndSendToUser(peerId, "/queue/stream.ice-candidate", payload);
        log.debug("ICE candidate forwarded to peer: {}", peerId);
    }
}

