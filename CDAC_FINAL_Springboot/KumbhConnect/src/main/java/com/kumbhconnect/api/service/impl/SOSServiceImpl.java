package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.SOSCreateDto;
import com.kumbhconnect.api.dto.SOSResponseDto;
import com.kumbhconnect.api.model.SOSRequest;
import com.kumbhconnect.api.model.User;
import com.kumbhconnect.api.repository.SOSRequestRepository;
import com.kumbhconnect.api.repository.UserRepository;
import com.kumbhconnect.api.service.SOSService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SOSServiceImpl implements SOSService {

    private final SOSRequestRepository sosRepository;
    private final UserRepository userRepository;

    @Override
    public SOSResponseDto createSOS(SOSCreateDto dto) {
        System.out.println("📍 Creating SOS for userId: " + dto.getUserId());
        SOSRequest sos = new SOSRequest();
        sos.setUserId(dto.getUserId());
        sos.setEmergencyType(dto.getEmergencyType());
        sos.setIssueType(dto.getIssueType());
        sos.setGoogleMapLink(dto.getGoogleMapLink());
        sos.setLocationText(dto.getLocationText());
        sos.setStatus("OPEN");
        sos.setCreatedAt(LocalDateTime.now());

        SOSRequest saved = sosRepository.save(sos);
        System.out.println("✅ SOS saved with ID: " + saved.getId());
        return map(saved);
    }

    @Override
    public List<SOSResponseDto> getAllSOS() {
        return sosRepository.findAll()
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    @Override
    public List<SOSResponseDto> getSOSByUser(Long userId) {
        return sosRepository.findByUserId(userId)
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    // 🔥 CHANGED HERE
    @Override
    public void updateStatus(Long id, String status) {
        SOSRequest sos = sosRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SOS not found"));
        sos.setStatus(status);
        sosRepository.save(sos);
    }

    @Override
    public void deleteSOS(Long id) {
        sosRepository.deleteById(id);
    }

    private SOSResponseDto map(SOSRequest s) {
        String userName = "Unknown";
        String mobileNumber = "N/A";

        if (s.getUserId() != null) {
            User u = userRepository.findById(s.getUserId()).orElse(null);
            if (u != null) {
                userName = u.getName();
                mobileNumber = u.getMobileNumber();
            }
        }

        return new SOSResponseDto(
                s.getId(),
                s.getUserId(),
                userName,
                mobileNumber,
                s.getEmergencyType(),
                s.getIssueType(),
                s.getGoogleMapLink(),
                s.getLocationText(),
                s.getStatus(),
                s.getCreatedAt());
    }
}
