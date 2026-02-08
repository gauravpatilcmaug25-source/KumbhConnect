package com.kumbhconnect.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.Donation;

public interface DonationRepository extends JpaRepository<Donation, Long> {
}

