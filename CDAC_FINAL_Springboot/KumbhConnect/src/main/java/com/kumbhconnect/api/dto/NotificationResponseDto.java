package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class NotificationResponseDto {
    private Long id;
    private String title;
    private String message;
    private Long createdBy;
}