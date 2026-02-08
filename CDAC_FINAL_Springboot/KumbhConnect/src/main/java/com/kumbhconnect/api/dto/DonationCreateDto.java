package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
public class DonationCreateDto {
    private String donorName;
    private String mobileNumber;
    private String address;
    private Double amount;
}
