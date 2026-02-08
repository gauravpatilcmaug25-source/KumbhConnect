package com.kumbhconnect.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
