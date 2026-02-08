package com.kumbhconnect.api.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
public class CartItemResponseDto {
    private Long id;
    private Long productId;
    private String productName;
    private Integer quantity;
    private Double price;
    private String imageUrl;
    private Integer stock;
}
