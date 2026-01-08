package com.free4talk.application.dto;

import com.free4talk.domain.model.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

/**
 * Create Room Request DTO
 */
@Data
public class CreateRoomRequest {
    @NotBlank(message = "Room name is required")
    @Size(max = 100, message = "Room name must not exceed 100 characters")
    private String name;
    
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;
    
    @NotNull(message = "Languages are required")
    @Size(min = 1, message = "At least one language is required")
    private List<String> languages;
    
    @NotNull(message = "Level is required")
    private User.LanguageLevel level;
    
    @NotNull(message = "Max participants is required")
    private Integer maxParticipants;
    
    private RoomPermissionsDTO permissions;
    
    @Data
    public static class RoomPermissionsDTO {
        private Boolean allowMic = true;
        private Boolean allowScreenShare = true;
        private Boolean allowChat = true;
        private Boolean allowImageUpload = true;
    }
}

