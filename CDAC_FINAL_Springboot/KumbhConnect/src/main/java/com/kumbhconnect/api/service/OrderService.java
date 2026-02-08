package com.kumbhconnect.api.service;

import java.util.List;

import com.kumbhconnect.api.dto.OrderResponseDto;

public interface OrderService {

    OrderResponseDto placeOrder(Long userId);

    List<OrderResponseDto> getOrdersByUser(Long userId);

    List<OrderResponseDto> getAllOrders();

    OrderResponseDto updateOrderStatus(Long orderId, String status);
}
