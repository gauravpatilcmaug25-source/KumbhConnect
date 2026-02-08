package com.kumbhconnect.api.service;

import java.util.List;

import com.kumbhconnect.api.dto.SOSCreateDto;
import com.kumbhconnect.api.dto.SOSResponseDto;

public interface SOSService {

    SOSResponseDto createSOS(SOSCreateDto dto);

    List<SOSResponseDto> getAllSOS();

    List<SOSResponseDto> getSOSByUser(Long userId);

    void updateStatus(Long id, String status); // 🔥 changed

    void deleteSOS(Long id);

}