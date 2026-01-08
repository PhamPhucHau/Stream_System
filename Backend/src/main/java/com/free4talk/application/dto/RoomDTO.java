package com.free4talk.application.dto;

import com.free4talk.domain.model.Room;
import com.free4talk.domain.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/**
 * Room DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomDTO {
    private String id;
    private String name;
    private String description;
    private List<String> languages;
    private User.LanguageLevel level;
    private Integer maxParticipants;
    private Integer currentParticipants;
    private Set<String> participants;
    private String ownerId;
    private Room.RoomPermissions permissions;
    private Boolean isFull;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

