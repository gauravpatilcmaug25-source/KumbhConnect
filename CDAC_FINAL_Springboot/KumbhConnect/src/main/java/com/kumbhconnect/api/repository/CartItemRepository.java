package com.kumbhconnect.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.CartItem;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    void deleteAllByProductId(Long productId);
}
