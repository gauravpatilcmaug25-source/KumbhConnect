package com.kumbhconnect.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
}

