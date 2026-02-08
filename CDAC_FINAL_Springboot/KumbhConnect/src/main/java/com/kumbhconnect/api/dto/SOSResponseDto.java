package com.kumbhconnect.api.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class SOSResponseDto {
    private Long id;
    private Long userId;
    private String userName;
    private String mobileNumber;
    private String emergencyType;
    private String issueType;
    private String googleMapLink;
    private String locationText;
    private String status;
    private java.time.LocalDateTime createdAt;
}
