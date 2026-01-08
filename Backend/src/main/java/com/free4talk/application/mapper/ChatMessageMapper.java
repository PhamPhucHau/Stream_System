package com.free4talk.application.mapper;

import com.free4talk.application.dto.ChatMessageDTO;
import com.free4talk.domain.model.ChatMessage;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

/**
 * Chat Message Mapper using MapStruct
 */
@Mapper(componentModel = "spring")
public interface ChatMessageMapper {
    
    ChatMessageMapper INSTANCE = Mappers.getMapper(ChatMessageMapper.class);
    
    ChatMessageDTO toDTO(ChatMessage message);
    
    ChatMessage toEntity(ChatMessageDTO dto);
}

