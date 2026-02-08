package com.kumbhconnect.api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.SOSRequest;

public interface SOSRequestRepository extends JpaRepository<SOSRequest, Long> {
    List<SOSRequest> findByUserId(Long userId);
}
