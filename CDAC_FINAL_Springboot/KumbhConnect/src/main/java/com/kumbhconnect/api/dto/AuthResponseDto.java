package com.kumbhconnect.api.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class AuthResponseDto {
    private String token;
    private String role;
    private Long userId;
}
