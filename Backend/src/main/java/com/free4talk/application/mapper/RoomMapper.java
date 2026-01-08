package com.free4talk.application.mapper;

import com.free4talk.application.dto.RoomDTO;
import com.free4talk.domain.model.Room;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

/**
 * Room Mapper using MapStruct
 */
@Mapper(componentModel = "spring")
public interface RoomMapper {
    
    RoomMapper INSTANCE = Mappers.getMapper(RoomMapper.class);
    
    @Mapping(target = "currentParticipants", expression = "java(room.getCurrentParticipants())")
    @Mapping(target = "isFull", expression = "java(room.isFull())")
    RoomDTO toDTO(Room room);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "infoHash", ignore = true)
    Room toEntity(RoomDTO dto);
}

