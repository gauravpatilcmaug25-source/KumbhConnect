package com.kumbhconnect.api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.kumbhconnect.api.dto.NotificationCreateDto;
import com.kumbhconnect.api.dto.NotificationResponseDto;
import com.kumbhconnect.api.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody NotificationCreateDto dto) {
        try {
            System.out.println("Creating notification: " + dto);
            NotificationResponseDto response = service.create(dto);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Notification creation error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to create notification: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponseDto>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }
}
