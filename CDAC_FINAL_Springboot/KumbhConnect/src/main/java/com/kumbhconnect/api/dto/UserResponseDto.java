package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class UserResponseDto {
    private Long id;
    private String name;
    private String email;
    private String mobileNumber;
    private String role;
}
