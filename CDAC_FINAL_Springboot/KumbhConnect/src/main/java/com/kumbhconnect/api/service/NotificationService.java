package com.kumbhconnect.api.service;

import java.util.List;
import com.kumbhconnect.api.dto.NotificationCreateDto;
import com.kumbhconnect.api.dto.NotificationResponseDto;

public interface NotificationService {

    NotificationResponseDto create(NotificationCreateDto dto);

    List<NotificationResponseDto> getAll();
}
