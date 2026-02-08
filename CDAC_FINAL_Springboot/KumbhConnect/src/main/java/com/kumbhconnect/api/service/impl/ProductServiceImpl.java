package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.ProductCreateDto;
import com.kumbhconnect.api.dto.ProductResponseDto;
import com.kumbhconnect.api.dto.ProductUpdateDto;
import com.kumbhconnect.api.exception.ResourceNotFoundException;
import com.kumbhconnect.api.model.Product;
import com.kumbhconnect.api.repository.ProductRepository;
import com.kumbhconnect.api.service.ProductService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository repository;
    private final com.kumbhconnect.api.repository.CartItemRepository cartItemRepository;

    @Override
    public List<ProductResponseDto> getAll() {
        return repository.findAll().stream().map(this::map).collect(Collectors.toList());
    }

    @Override
    public ProductResponseDto getById(Long id) {
        return map(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found")));
    }

    @Override
    public ProductResponseDto create(ProductCreateDto dto) {
        Product p = new Product(null, dto.getName(), dto.getDescription(),
                dto.getPrice(), dto.getStock(), dto.getImageUrl(), LocalDateTime.now());
        return map(repository.save(p));
    }

    @Override
    public ProductResponseDto update(Long id, ProductUpdateDto dto) {
        Product p = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        p.setName(dto.getName());
        p.setDescription(dto.getDescription());
        p.setPrice(dto.getPrice());
        p.setStock(dto.getStock());
        return map(repository.save(p));
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void delete(Long id) {
        // Delete related cart items first
        cartItemRepository.deleteAllByProductId(id);
        repository.deleteById(id);
    }

    private ProductResponseDto map(Product p) {
        return new ProductResponseDto(
                p.getId(), p.getName(), p.getDescription(),
                p.getPrice(), p.getStock(), p.getImageUrl());
    }
}
