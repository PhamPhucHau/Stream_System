package com.free4talk.application.mapper;

import com.free4talk.application.dto.UserDTO;
import com.free4talk.domain.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

/**
 * User Mapper using MapStruct
 * Design Pattern: Mapper Pattern
 * Memory Optimization: MapStruct generates code at compile time (no runtime overhead)
 */
@Mapper(componentModel = "spring")
public interface UserMapper {
    
    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);
    
    UserDTO toDTO(User user);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    User toEntity(UserDTO dto);
}

