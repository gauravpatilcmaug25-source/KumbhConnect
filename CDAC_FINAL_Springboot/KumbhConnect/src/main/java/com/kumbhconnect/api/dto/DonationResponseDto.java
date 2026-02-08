package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class DonationResponseDto {
    private Long id;
    private String donorName;
    private Double amount;
    private String paymentId;
}

