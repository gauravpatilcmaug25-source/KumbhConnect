package com.kumbhconnect.api.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class OrderResponseDto {
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private String userMobile;
    private Double totalAmount;
    private String status;
    private java.time.LocalDateTime createdAt;
    private List<OrderItemResponseDto> items;
}
