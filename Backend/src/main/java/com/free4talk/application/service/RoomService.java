package com.free4talk.application.service;

import com.free4talk.application.dto.CreateRoomRequest;
import com.free4talk.application.dto.RoomDTO;
import com.free4talk.application.mapper.RoomMapper;
import com.free4talk.domain.model.Room;
import com.free4talk.domain.model.User;
import com.free4talk.domain.repository.RoomRepository;
import com.free4talk.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Room Service
 * 
 * Design Pattern: Service Pattern + Factory Pattern (room creation)
 * Memory Optimization:
 * - Uses DTOs for API responses
 * - Efficient queries with projections
 * - Transaction management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RoomService {
    
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final RoomMapper roomMapper;
    
    @Value("${app.room.max-participants:50}")
    private Integer maxRoomParticipants;
    
    @Value("${app.room.default-max-participants:10}")
    private Integer defaultMaxParticipants;
    
    /**
     * Create Room - Factory Pattern
     */
    @Transactional
    public RoomDTO createRoom(String ownerId, CreateRoomRequest request) {
        // Validate owner exists
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("Owner not found: " + ownerId));
        
        // Validate max participants
        if (request.getMaxParticipants() > maxRoomParticipants) {
            throw new IllegalArgumentException("Max participants cannot exceed " + maxRoomParticipants);
        }
        
        // Create room using Factory Pattern
        Room room = Room.builder()
                .id(UUID.randomUUID().toString())
                .name(request.getName())
                .description(request.getDescription())
                .languages(request.getLanguages())
                .level(request.getLevel())
                .maxParticipants(request.getMaxParticipants() != null 
                        ? request.getMaxParticipants() 
                        : defaultMaxParticipants)
                .ownerId(ownerId)
                .permissions(createRoomPermissions(request.getPermissions()))
                .build();
        
        // Add owner as first participant
        room.addParticipant(ownerId);
        
        Room savedRoom = roomRepository.save(room);
        log.info("Room created: {} by owner: {}", savedRoom.getId(), ownerId);
        
        return roomMapper.toDTO(savedRoom);
    }
    
    /**
     * Factory method for Room Permissions
     */
    private Room.RoomPermissions createRoomPermissions(CreateRoomRequest.RoomPermissionsDTO dto) {
        if (dto == null) {
            return Room.RoomPermissions.builder().build(); // Default permissions
        }
        
        return Room.RoomPermissions.builder()
                .allowMic(dto.getAllowMic() != null ? dto.getAllowMic() : true)
                .allowScreenShare(dto.getAllowScreenShare() != null ? dto.getAllowScreenShare() : true)
                .allowChat(dto.getAllowChat() != null ? dto.getAllowChat() : true)
                .allowImageUpload(dto.getAllowImageUpload() != null ? dto.getAllowImageUpload() : true)
                .build();
    }
    
    @Transactional
    public RoomDTO joinRoom(String roomId, String userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found: " + roomId));
        
        if (!room.canJoin()) {
            throw new IllegalStateException("Room is full");
        }
        
        if (room.getParticipants().contains(userId)) {
            throw new IllegalStateException("User already in room");
        }
        
        room.addParticipant(userId);
        Room savedRoom = roomRepository.save(room);
        
        log.info("User {} joined room {}", userId, roomId);
        return roomMapper.toDTO(savedRoom);
    }
    
    @Transactional
    public void leaveRoom(String roomId, String userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found: " + roomId));
        
        if (room.isOwner(userId)) {
            throw new IllegalStateException("Room owner cannot leave room");
        }
        
        room.removeParticipant(userId);
        roomRepository.save(room);
        
        log.info("User {} left room {}", userId, roomId);
    }
    
    @Transactional(readOnly = true)
    public RoomDTO getRoom(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found: " + roomId));
        return roomMapper.toDTO(room);
    }
    
    @Transactional(readOnly = true)
    public List<RoomDTO> listRooms(List<String> languages, User.LanguageLevel level) {
        List<Room> rooms = roomRepository.findAvailableRooms(languages, level);
        return rooms.stream()
                .map(roomMapper::toDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<RoomDTO> searchRooms(String searchTerm) {
        List<Room> rooms = roomRepository.searchRooms(searchTerm);
        return rooms.stream()
                .map(roomMapper::toDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public RoomDTO updateRoom(String roomId, String userId, RoomDTO roomDTO) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found: " + roomId));
        
        if (!room.isOwner(userId)) {
            throw new IllegalStateException("Only room owner can update room");
        }
        
        if (roomDTO.getName() != null) room.setName(roomDTO.getName());
        if (roomDTO.getDescription() != null) room.setDescription(roomDTO.getDescription());
        if (roomDTO.getPermissions() != null) room.setPermissions(roomDTO.getPermissions());
        
        Room savedRoom = roomRepository.save(room);
        return roomMapper.toDTO(savedRoom);
    }
    
    @Transactional
    public void kickUser(String roomId, String ownerId, String userIdToKick) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found: " + roomId));
        
        if (!room.isOwner(ownerId)) {
            throw new IllegalStateException("Only room owner can kick users");
        }
        
        if (room.isOwner(userIdToKick)) {
            throw new IllegalStateException("Cannot kick room owner");
        }
        
        room.removeParticipant(userIdToKick);
        roomRepository.save(room);
        
        log.info("User {} kicked from room {} by owner {}", userIdToKick, roomId, ownerId);
    }
}

