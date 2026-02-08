package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.NotificationCreateDto;
import com.kumbhconnect.api.dto.NotificationResponseDto;
import com.kumbhconnect.api.model.Notification;
import com.kumbhconnect.api.repository.NotificationRepository;
import com.kumbhconnect.api.service.NotificationService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    @Override
    public NotificationResponseDto create(NotificationCreateDto dto) {
        Notification n = new Notification();
        n.setTitle(dto.getTitle());
        n.setMessage(dto.getMessage());
        n.setCreatedBy(dto.getCreatedBy());
        n.setCreatedAt(LocalDateTime.now());

        return map(repository.save(n));
    }

    @Override
    public List<NotificationResponseDto> getAll() {
        return repository.findAll()
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    private NotificationResponseDto map(Notification n) {
        return new NotificationResponseDto(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getCreatedBy()
        );
    }
}
