package com.free4talk.domain.repository;

import com.free4talk.domain.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * User Repository
 * 
 * Design Pattern: Repository Pattern
 * Memory Optimization:
 * - Uses projection queries to fetch only needed fields
 * - Indexed queries for fast lookups
 */
@Repository
public interface UserRepository extends MongoRepository<User, String> {
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByGoogleId(String googleId);
    
    @Query("{ 'email': ?0 }")
    Optional<User> findUserByEmail(String email);
    
    @Query("{ 'language': ?0, 'level': ?1 }")
    List<User> findByLanguageAndLevel(String language, User.LanguageLevel level);
    
    @Query("{ 'followers': ?0 }")
    List<User> findUsersFollowingMe(String userId);
    
    @Query("{ 'following': ?0 }")
    List<User> findUsersIFollow(String userId);
    
    @Query(value = "{ 'email': { $regex: ?0, $options: 'i' } }", fields = "{ 'id': 1, 'name': 1, 'email': 1, 'avatar': 1 }")
    List<User> searchUsers(String searchTerm);
    
    boolean existsByEmail(String email);
    
    boolean existsByGoogleId(String googleId);
}

