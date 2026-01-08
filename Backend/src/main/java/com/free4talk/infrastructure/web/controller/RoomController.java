package com.free4talk.infrastructure.web.controller;

import com.free4talk.application.dto.CreateRoomRequest;
import com.free4talk.application.dto.RoomDTO;
import com.free4talk.application.service.RoomService;
import com.free4talk.domain.model.User;
import com.free4talk.infrastructure.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Room Controller
 */
@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
@Slf4j
public class RoomController {
    
    private final RoomService roomService;
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createRoom(
            @CurrentUser String userId,
            @Valid @RequestBody CreateRoomRequest request) {
        try {
            RoomDTO room = roomService.createRoom(userId, request);
            return ResponseEntity.ok(Map.of("success", true, "data", room));
        } catch (Exception e) {
            log.error("Create room error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{roomId}/join")
    public ResponseEntity<Map<String, Object>> joinRoom(
            @PathVariable String roomId,
            @CurrentUser String userId) {
        try {
            RoomDTO room = roomService.joinRoom(roomId, userId);
            return ResponseEntity.ok(Map.of("success", true, "data", room));
        } catch (Exception e) {
            log.error("Join room error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{roomId}/leave")
    public ResponseEntity<Map<String, Object>> leaveRoom(
            @PathVariable String roomId,
            @CurrentUser String userId) {
        try {
            roomService.leaveRoom(roomId, userId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Left room successfully"));
        } catch (Exception e) {
            log.error("Leave room error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/{roomId}")
    public ResponseEntity<Map<String, Object>> getRoom(@PathVariable String roomId) {
        try {
            RoomDTO room = roomService.getRoom(roomId);
            return ResponseEntity.ok(Map.of("success", true, "data", room));
        } catch (Exception e) {
            log.error("Get room error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> listRooms(
            @RequestParam(required = false) List<String> languages,
            @RequestParam(required = false) User.LanguageLevel level) {
        try {
            List<RoomDTO> rooms = roomService.listRooms(languages, level);
            return ResponseEntity.ok(Map.of("success", true, "data", rooms));
        } catch (Exception e) {
            log.error("List rooms error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchRooms(@RequestParam String q) {
        try {
            List<RoomDTO> rooms = roomService.searchRooms(q);
            return ResponseEntity.ok(Map.of("success", true, "data", rooms));
        } catch (Exception e) {
            log.error("Search rooms error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PutMapping("/{roomId}")
    public ResponseEntity<Map<String, Object>> updateRoom(
            @PathVariable String roomId,
            @CurrentUser String userId,
            @RequestBody RoomDTO roomDTO) {
        try {
            RoomDTO room = roomService.updateRoom(roomId, userId, roomDTO);
            return ResponseEntity.ok(Map.of("success", true, "data", room));
        } catch (Exception e) {
            log.error("Update room error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{roomId}/kick")
    public ResponseEntity<Map<String, Object>> kickUser(
            @PathVariable String roomId,
            @CurrentUser String ownerId,
            @RequestBody Map<String, String> request) {
        try {
            String userIdToKick = request.get("userId");
            roomService.kickUser(roomId, ownerId, userIdToKick);
            return ResponseEntity.ok(Map.of("success", true, "message", "User kicked successfully"));
        } catch (Exception e) {
            log.error("Kick user error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{roomId}/block")
    public ResponseEntity<Map<String, Object>> blockUser(
            @PathVariable String roomId,
            @CurrentUser String userId,
            @RequestBody Map<String, String> request) {
        try {
            String userIdToBlock = request.get("userId");
            // TODO: Implement block user logic in RoomService
            log.info("User {} blocked user {} in room {}", userId, userIdToBlock, roomId);
            return ResponseEntity.ok(Map.of("success", true, "message", "User blocked successfully"));
        } catch (Exception e) {
            log.error("Block user error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}

