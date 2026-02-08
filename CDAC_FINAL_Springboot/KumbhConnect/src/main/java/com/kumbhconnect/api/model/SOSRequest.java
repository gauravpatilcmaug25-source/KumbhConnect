package com.kumbhconnect.api.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "sos_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SOSRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String emergencyType;
    private String issueType;
    private String googleMapLink;
    private String locationText;
    private String status;
    private LocalDateTime createdAt;
}
