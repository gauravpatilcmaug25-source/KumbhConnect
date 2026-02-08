package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.OrderItemResponseDto;
import com.kumbhconnect.api.dto.OrderResponseDto;
import com.kumbhconnect.api.model.Cart;
import com.kumbhconnect.api.model.CartItem;
import com.kumbhconnect.api.model.Order;
import com.kumbhconnect.api.model.OrderItem;
import com.kumbhconnect.api.model.Product;
import com.kumbhconnect.api.model.User;
import com.kumbhconnect.api.repository.CartRepository;
import com.kumbhconnect.api.repository.OrderItemRepository;
import com.kumbhconnect.api.repository.OrderRepository;
import com.kumbhconnect.api.repository.ProductRepository;
import com.kumbhconnect.api.repository.UserRepository;
import com.kumbhconnect.api.service.OrderService;

import lombok.RequiredArgsConstructor;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    public OrderResponseDto placeOrder(Long userId) {

        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        Order order = new Order();
        order.setUserId(userId);
        order.setStatus("PENDING");
        order.setCreatedAt(LocalDateTime.now());
        order.setTotalAmount(0.0);

        orderRepository.save(order);

        double total = 0;

        for (CartItem ci : cart.getItems()) {
            Product p = ci.getProduct();

            // Stock Validation
            if (p.getStock() == null || p.getStock() < ci.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + p.getName() + ". Available: "
                        + (p.getStock() == null ? 0 : p.getStock()));
            }

            // Reduce Stock
            p.setStock(p.getStock() - ci.getQuantity());
            productRepository.save(p);

            double price = p.getPrice() * ci.getQuantity();
            total += price;

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(p);
            item.setQuantity(ci.getQuantity());
            item.setPrice(price);

            orderItemRepository.save(item);
        }

        order.setTotalAmount(total);
        orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        return mapToDto(order);
    }

    private OrderResponseDto mapToDto(Order o) {
        var items = o.getItems().stream()
                .map(i -> new OrderItemResponseDto(
                        i.getProduct().getId(),
                        i.getProduct().getName(),
                        i.getQuantity(),
                        i.getPrice(),
                        i.getProduct().getImageUrl()))
                .collect(Collectors.toList());

        User user = userRepository.findById(o.getUserId()).orElse(null);

        return new OrderResponseDto(
                o.getId(),
                o.getUserId(),
                user != null ? user.getName() : "Unknown",
                user != null ? user.getEmail() : "N/A",
                user != null ? user.getMobileNumber() : "N/A",
                o.getTotalAmount(),
                o.getStatus(),
                o.getCreatedAt(),
                items);
    }

    @Override
    public List<OrderResponseDto> getOrdersByUser(Long userId) {
        return orderRepository.findByUserId(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponseDto> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponseDto updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        orderRepository.save(order);
        return mapToDto(order);
    }
}
