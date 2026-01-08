package com.free4talk.domain.repository;

import com.free4talk.domain.model.Follow;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Follow Repository
 * 
 * Design Pattern: Repository Pattern
 */
@Repository
public interface FollowRepository extends MongoRepository<Follow, String> {
    
    Optional<Follow> findByFollowerIdAndFollowingId(String followerId, String followingId);
    
    List<Follow> findByFollowerId(String followerId);
    
    List<Follow> findByFollowingId(String followingId);
    
    boolean existsByFollowerIdAndFollowingId(String followerId, String followingId);
    
    void deleteByFollowerIdAndFollowingId(String followerId, String followingId);
    
    @Query("{ 'followerId': ?0 }")
    long countByFollowerId(String followerId);
    
    @Query("{ 'followingId': ?0 }")
    long countByFollowingId(String followingId);
}

