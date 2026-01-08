package com.free4talk.infrastructure.web.controller;

import com.free4talk.application.service.FollowService;
import com.free4talk.infrastructure.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Follow Controller
 */
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Slf4j
public class FollowController {
    
    private final FollowService followService;
    
    @PostMapping("/{userId}/follow")
    public ResponseEntity<Map<String, Object>> followUser(
            @PathVariable String userId,
            @CurrentUser String followerId) {
        try {
            followService.followUser(followerId, userId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Followed successfully"));
        } catch (Exception e) {
            log.error("Follow user error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{userId}/unfollow")
    public ResponseEntity<Map<String, Object>> unfollowUser(
            @PathVariable String userId,
            @CurrentUser String followerId) {
        try {
            followService.unfollowUser(followerId, userId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Unfollowed successfully"));
        } catch (Exception e) {
            log.error("Unfollow user error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @PostMapping("/{userId}/remove-follower")
    public ResponseEntity<Map<String, Object>> removeFollower(
            @PathVariable String userId,
            @CurrentUser String currentUserId,
            @RequestBody Map<String, String> request) {
        try {
            String followerId = request.get("followerId");
            followService.removeFollower(currentUserId, followerId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Follower removed successfully"));
        } catch (Exception e) {
            log.error("Remove follower error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/{userId}/followers")
    public ResponseEntity<Map<String, Object>> getFollowers(@PathVariable String userId) {
        try {
            List<String> followers = followService.getFollowers(userId);
            return ResponseEntity.ok(Map.of("success", true, "data", followers));
        } catch (Exception e) {
            log.error("Get followers error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    
    @GetMapping("/{userId}/following")
    public ResponseEntity<Map<String, Object>> getFollowing(@PathVariable String userId) {
        try {
            List<String> following = followService.getFollowing(userId);
            return ResponseEntity.ok(Map.of("success", true, "data", following));
        } catch (Exception e) {
            log.error("Get following error", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}

