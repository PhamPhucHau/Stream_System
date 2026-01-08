package com.free4talk.domain.repository;

import com.free4talk.domain.model.Room;
import com.free4talk.domain.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Room Repository
 * 
 * Design Pattern: Repository Pattern
 * Memory Optimization:
 * - Uses projection for list queries
 * - Indexed queries for performance
 */
@Repository
public interface RoomRepository extends MongoRepository<Room, String> {
    
    @Query("{ 'participants': ?0 }")
    List<Room> findRoomsByParticipant(String userId);
    
    @Query("{ 'ownerId': ?0 }")
    List<Room> findRoomsByOwner(String ownerId);
    
    @Query("{ 'languages': { $in: ?0 }, 'level': ?1, 'participants': { $size: { $lt: '$maxParticipants' } } }")
    List<Room> findAvailableRooms(List<String> languages, User.LanguageLevel level);
    
    @Query(value = "{ $or: [ { 'name': { $regex: ?0, $options: 'i' } }, { 'description': { $regex: ?0, $options: 'i' } } ] }", 
           fields = "{ 'id': 1, 'name': 1, 'description': 1, 'languages': 1, 'level': 1, 'currentParticipants': 1, 'maxParticipants': 1 }")
    List<Room> searchRooms(String searchTerm);
    
    @Query("{ 'participants': { $size: { $lt: '$maxParticipants' } } }")
    List<Room> findRoomsWithAvailableSlots();
    
    @Query("{ 'id': ?0, 'participants': ?1 }")
    Optional<Room> findRoomWithParticipant(String roomId, String userId);
    
    boolean existsByIdAndParticipantsContaining(String roomId, String userId);
}

