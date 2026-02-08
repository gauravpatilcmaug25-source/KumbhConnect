package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
public class NotificationCreateDto {
    private String title;
    private String message;
    private Long createdBy;
}

