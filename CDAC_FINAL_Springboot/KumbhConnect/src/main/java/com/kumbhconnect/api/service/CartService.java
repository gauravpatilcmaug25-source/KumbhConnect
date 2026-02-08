package com.kumbhconnect.api.service;

import com.kumbhconnect.api.dto.CartAddDto;
import com.kumbhconnect.api.dto.CartResponseDto;
import com.kumbhconnect.api.model.Cart;

public interface CartService {

    void addToCart(CartAddDto dto);

    CartResponseDto getCart(Long userId);

    void removeItem(Long userId, Long productId);

    void updateItemQuantity(Long userId, Long productId, int quantity);

    void clearCart(Long userId);

    Cart getCartByUserId(Long userId);

}
