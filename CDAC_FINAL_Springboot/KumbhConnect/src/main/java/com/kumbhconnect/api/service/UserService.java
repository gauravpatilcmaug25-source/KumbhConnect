package com.kumbhconnect.api.service;


import java.util.List;

import com.kumbhconnect.api.dto.UserCreateDto;
import com.kumbhconnect.api.dto.UserResponseDto;

public interface UserService {

    UserResponseDto getUserById(Long id);
    UserResponseDto createUser(UserCreateDto dto);

    List<UserResponseDto> getAllUsers();

   

    UserResponseDto updateUser(Long id, UserCreateDto dto);

    void deleteUser(Long id);
}
