package com.kumbhconnect.api.dto;


import lombok.*;

@Getter
@Setter
public class ProductCreateDto {
    private String name;
    private String description;
    private Double price;
    private Integer stock;
    private String imageUrl; // Will be populated after file upload
}

