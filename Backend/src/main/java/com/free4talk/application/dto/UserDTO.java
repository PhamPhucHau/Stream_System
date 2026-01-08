package com.free4talk.application.dto;

import com.free4talk.domain.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * User DTO
 * Design Pattern: DTO Pattern - Separates domain model from API layer
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private String id;
    private String name;
    private String email;
    private String avatar;
    private Boolean isVerified;
    private User.UserRole role;
    private String language;
    private User.LanguageLevel level;
    private List<String> followers;
    private List<String> following;
    private LocalDateTime createdAt;
}

