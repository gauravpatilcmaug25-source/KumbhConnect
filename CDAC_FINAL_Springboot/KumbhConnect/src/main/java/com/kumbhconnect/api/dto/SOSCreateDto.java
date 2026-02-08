package com.kumbhconnect.api.dto;

import lombok.*;

@Getter
@Setter
public class SOSCreateDto {
    private Long userId;
    private String emergencyType;
    private String issueType;
    private String googleMapLink;
    private String locationText;
}
