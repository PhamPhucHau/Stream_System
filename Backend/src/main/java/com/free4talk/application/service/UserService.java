package com.free4talk.application.service;

import com.free4talk.application.dto.UserDTO;
import com.free4talk.application.mapper.UserMapper;
import com.free4talk.domain.model.User;
import com.free4talk.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * User Service
 * 
 * Design Pattern: Service Pattern
 * Memory Optimization:
 * - Uses DTOs to avoid loading unnecessary data
 * - Stream API for efficient processing
 * - Transaction management for consistency
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    
    @Transactional(readOnly = true)
    public UserDTO getUserById(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        return userMapper.toDTO(user);
    }
    
    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
        return userMapper.toDTO(user);
    }
    
    @Transactional
    public UserDTO createOrUpdateUser(User user) {
        User savedUser = userRepository.save(user);
        log.info("User created/updated: {}", savedUser.getId());
        return userMapper.toDTO(savedUser);
    }
    
    @Transactional
    public UserDTO updateUser(String userId, UserDTO userDTO) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        
        // Update fields
        if (userDTO.getName() != null) user.setName(userDTO.getName());
        if (userDTO.getAvatar() != null) user.setAvatar(userDTO.getAvatar());
        if (userDTO.getLanguage() != null) user.setLanguage(userDTO.getLanguage());
        if (userDTO.getLevel() != null) user.setLevel(userDTO.getLevel());
        
        User savedUser = userRepository.save(user);
        return userMapper.toDTO(savedUser);
    }
    
    @Transactional(readOnly = true)
    public List<UserDTO> searchUsers(String searchTerm) {
        return userRepository.searchUsers(searchTerm).stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public User findUserEntityById(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
    }
}

