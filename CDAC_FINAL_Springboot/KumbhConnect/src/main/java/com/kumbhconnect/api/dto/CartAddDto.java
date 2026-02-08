package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
public class CartAddDto {
    private Long userId;
    private Long productId;
    private Integer quantity;
}
