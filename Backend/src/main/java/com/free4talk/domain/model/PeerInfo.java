package com.free4talk.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * Peer Information for P2P Streaming
 * 
 * Design Pattern: Entity (Domain Model)
 * Used for tracking peer connections in rooms
 */
@Document(collection = "peer_info")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PeerInfo {
    
    @Id
    private String id;
    
    private String roomId;
    private String userId;
    private String peerId;
    
    private String infoHash; // Torrent info hash
    
    @Builder.Default
    private Boolean isConnected = false;
    
    @Builder.Default
    private Boolean isMuted = false;
    
    @Builder.Default
    private Boolean isVideoEnabled = false;
    
    @Builder.Default
    private Boolean isScreenSharing = false;
    
    private LocalDateTime connectedAt;
    private LocalDateTime lastSeenAt;
}

