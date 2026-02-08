package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
public class ProductUpdateDto {
    private String name;
    private String description;
    private Double price;
    private Integer stock;
}

