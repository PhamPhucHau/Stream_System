package com.free4talk.domain.repository;

import com.free4talk.domain.model.PeerInfo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Peer Info Repository
 * 
 * Design Pattern: Repository Pattern
 * Used for tracking P2P connections
 */
@Repository
public interface PeerInfoRepository extends MongoRepository<PeerInfo, String> {
    
    List<PeerInfo> findByRoomId(String roomId);
    
    Optional<PeerInfo> findByRoomIdAndUserId(String roomId, String userId);
    
    Optional<PeerInfo> findByPeerId(String peerId);
    
    @Query("{ 'roomId': ?0, 'isConnected': true }")
    List<PeerInfo> findConnectedPeers(String roomId);
    
    void deleteByRoomId(String roomId);
    
    void deleteByRoomIdAndUserId(String roomId, String userId);
}

