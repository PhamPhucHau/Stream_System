package com.free4talk.infrastructure.web.controller;

import com.free4talk.application.dto.UserDTO;
import com.free4talk.application.service.UserService;
import com.free4talk.infrastructure.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * User Controller
 */
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    
    private final UserService userService;
    
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUser(@PathVariable String userId) {
        try {
            UserDTO user = userService.getUserById(userId);
            return ResponseEntity.ok(Map.of("success", true, "data", user));
        } catch (Exception e) {
            log.error("Get user error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchUsers(@RequestParam String q) {
        try {
            List<UserDTO> users = userService.searchUsers(q);
            return ResponseEntity.ok(Map.of("success", true, "data", users));
        } catch (Exception e) {
            log.error("Search users error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PutMapping("/me")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @CurrentUser String userId,
            @RequestBody UserDTO userDTO) {
        try {
            UserDTO updatedUser = userService.updateUser(userId, userDTO);
            return ResponseEntity.ok(Map.of("success", true, "data", updatedUser));
        } catch (Exception e) {
            log.error("Update profile error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}

