package com.kumbhconnect.api.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class OrderItemResponseDto {
    private Long productId;
    private String productName;
    private Integer quantity;
    private Double price;
    private String imageUrl;
}
