package com.kumbhconnect.api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.kumbhconnect.api.dto.AddToCartRequest;
import com.kumbhconnect.api.dto.CartAddDto;
import com.kumbhconnect.api.dto.CartResponseDto;
import com.kumbhconnect.api.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/add")
    public ResponseEntity<CartResponseDto> addToCart(@RequestBody AddToCartRequest req) {
        CartAddDto dto = new CartAddDto();
        dto.setUserId(req.getUserId());
        dto.setProductId(req.getProductId());
        dto.setQuantity(req.getQuantity());

        cartService.addToCart(dto);
        return ResponseEntity.ok(cartService.getCart(req.getUserId()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<CartResponseDto> getCart(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    @DeleteMapping("/item/{productId}")
    public ResponseEntity<CartResponseDto> removeItem(@PathVariable Long productId, @RequestParam Long userId) {
        cartService.removeItem(userId, productId);
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    @PutMapping("/item/{productId}")
    public ResponseEntity<CartResponseDto> updateItemQuantity(@PathVariable Long productId,
            @RequestParam Long userId,
            @RequestBody com.kumbhconnect.api.dto.CartUpdateDto req) {
        cartService.updateItemQuantity(userId, productId, req.getQuantity());
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<CartResponseDto> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(cartService.getCart(userId));
    }
}
