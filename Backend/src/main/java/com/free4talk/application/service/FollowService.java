package com.free4talk.application.service;

import com.free4talk.domain.model.Follow;
import com.free4talk.domain.model.User;
import com.free4talk.domain.repository.FollowRepository;
import com.free4talk.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Follow Service
 * 
 * Design Pattern: Service Pattern
 * Handles follow/unfollow relationships
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FollowService {
    
    private final FollowRepository followRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public void followUser(String followerId, String followingId) {
        if (followerId.equals(followingId)) {
            throw new IllegalArgumentException("Cannot follow yourself");
        }
        
        // Check if already following
        if (followRepository.existsByFollowerIdAndFollowingId(followerId, followingId)) {
            throw new IllegalStateException("Already following this user");
        }
        
        // Validate users exist
        User follower = userRepository.findById(followerId)
                .orElseThrow(() -> new RuntimeException("Follower not found: " + followerId));
        User following = userRepository.findById(followingId)
                .orElseThrow(() -> new RuntimeException("Following user not found: " + followingId));
        
        // Create follow relationship
        Follow follow = Follow.builder()
                .id(UUID.randomUUID().toString())
                .followerId(followerId)
                .followingId(followingId)
                .build();
        
        followRepository.save(follow);
        
        // Update user entities
        follower.addFollowing(followingId);
        following.addFollower(followerId);
        userRepository.save(follower);
        userRepository.save(following);
        
        log.info("User {} followed user {}", followerId, followingId);
    }
    
    @Transactional
    public void unfollowUser(String followerId, String followingId) {
        Follow follow = followRepository.findByFollowerIdAndFollowingId(followerId, followingId)
                .orElseThrow(() -> new RuntimeException("Follow relationship not found"));
        
        followRepository.delete(follow);
        
        // Update user entities
        User follower = userRepository.findById(followerId).orElse(null);
        User following = userRepository.findById(followingId).orElse(null);
        
        if (follower != null) {
            follower.removeFollowing(followingId);
            userRepository.save(follower);
        }
        
        if (following != null) {
            following.removeFollower(followerId);
            userRepository.save(following);
        }
        
        log.info("User {} unfollowed user {}", followerId, followingId);
    }
    
    @Transactional
    public void removeFollower(String userId, String followerId) {
        // Only supporters can remove followers
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        
        if (!user.isSupporter()) {
            throw new IllegalStateException("Only supporters can remove followers");
        }
        
        unfollowUser(followerId, userId);
        log.info("Supporter {} removed follower {}", userId, followerId);
    }
    
    @Transactional(readOnly = true)
    public List<String> getFollowers(String userId) {
        return followRepository.findByFollowingId(userId).stream()
                .map(Follow::getFollowerId)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<String> getFollowing(String userId) {
        return followRepository.findByFollowerId(userId).stream()
                .map(Follow::getFollowingId)
                .collect(Collectors.toList());
    }
}

