package com.kumbhconnect.api.service.impl;

import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.CartAddDto;
import com.kumbhconnect.api.dto.CartItemResponseDto;
import com.kumbhconnect.api.dto.CartResponseDto;
import com.kumbhconnect.api.model.Cart;
import com.kumbhconnect.api.model.CartItem;
import com.kumbhconnect.api.model.Product;
import com.kumbhconnect.api.repository.CartItemRepository;
import com.kumbhconnect.api.repository.CartRepository;
import com.kumbhconnect.api.repository.ProductRepository;
import com.kumbhconnect.api.service.CartService;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CartServiceImpl implements CartService {

        private final CartRepository cartRepository;
        private final CartItemRepository itemRepository;
        private final ProductRepository productRepository;
        private final com.kumbhconnect.api.repository.UserRepository userRepository;

        @Override
        public void addToCart(CartAddDto dto) {

                Cart cart = cartRepository.findByUser_Id(dto.getUserId())
                                .orElseGet(() -> {
                                        Cart c = new Cart();
                                        com.kumbhconnect.api.model.User u = userRepository.findById(dto.getUserId())
                                                        .orElseThrow(() -> new RuntimeException("User not found"));
                                        c.setUser(u);
                                        return cartRepository.save(c);
                                });

                Product product = productRepository.findById(dto.getProductId())
                                .orElseThrow(() -> new RuntimeException("Product not found"));

                // Check if product already exists in cart
                java.util.Optional<CartItem> existingItem = cart.getItems().stream()
                                .filter(i -> i.getProduct().getId().equals(dto.getProductId()))
                                .findFirst();

                if (existingItem.isPresent()) {
                        CartItem item = existingItem.get();
                        item.setQuantity(item.getQuantity() + dto.getQuantity());
                        itemRepository.save(item);
                } else {
                        CartItem item = new CartItem();
                        item.setCart(cart);
                        item.setProduct(product);
                        item.setQuantity(dto.getQuantity());
                        itemRepository.save(item);
                }
        }

        @Override
        public CartResponseDto getCart(Long userId) {

                Cart cart = cartRepository.findByUser_Id(userId)
                                .orElseThrow(() -> new RuntimeException("Cart not found"));

                var items = cart.getItems().stream()
                                .map(i -> new CartItemResponseDto(
                                                i.getId(),
                                                i.getProduct().getId(),
                                                i.getProduct().getName(),
                                                i.getQuantity(),
                                                i.getProduct().getPrice() * i.getQuantity(),
                                                i.getProduct().getImageUrl(),
                                                i.getProduct().getStock()))
                                .collect(Collectors.toList());

                double total = items.stream()
                                .mapToDouble(CartItemResponseDto::getPrice)
                                .sum();

                return new CartResponseDto(cart.getId(), userId, items, total);
        }

        @Override
        public void removeItem(Long userId, Long productId) {
                Cart cart = cartRepository.findByUser_Id(userId)
                                .orElseThrow(() -> new RuntimeException("Cart not found"));

                CartItem itemToRemove = cart.getItems().stream()
                                .filter(item -> item.getProduct().getId().equals(productId))
                                .findFirst()
                                .orElseThrow(() -> new RuntimeException("Item not found in cart"));

                cart.getItems().remove(itemToRemove);
                itemRepository.delete(itemToRemove);
                cartRepository.save(cart);
        }

        @Override
        public void updateItemQuantity(Long userId, Long productId, int quantity) {
                Cart cart = cartRepository.findByUser_Id(userId)
                                .orElseThrow(() -> new RuntimeException("Cart not found"));

                CartItem itemToUpdate = cart.getItems().stream()
                                .filter(item -> item.getProduct().getId().equals(productId))
                                .findFirst()
                                .orElseThrow(() -> new RuntimeException("Item not found in cart"));

                itemToUpdate.setQuantity(quantity);
                itemRepository.save(itemToUpdate);
        }

        @Override
        public void clearCart(Long userId) {

                Cart cart = cartRepository.findByUser_Id(userId)
                                .orElseThrow(() -> new RuntimeException("Cart not found"));

                cart.getItems().clear();
                cartRepository.save(cart);
        }

        @Override
        public Cart getCartByUserId(Long userId) {
                return cartRepository.findByUser_Id(userId)
                                .orElseThrow(() -> new RuntimeException("Cart not found for user " + userId));
        }
}
