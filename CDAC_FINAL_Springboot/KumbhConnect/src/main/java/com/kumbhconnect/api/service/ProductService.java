package com.kumbhconnect.api.service;


import java.util.List;

import com.kumbhconnect.api.dto.ProductCreateDto;
import com.kumbhconnect.api.dto.ProductResponseDto;
import com.kumbhconnect.api.dto.ProductUpdateDto;

public interface ProductService {

    List<ProductResponseDto> getAll();

    ProductResponseDto getById(Long id);

    ProductResponseDto create(ProductCreateDto dto);

    ProductResponseDto update(Long id, ProductUpdateDto dto);

    void delete(Long id);
}

