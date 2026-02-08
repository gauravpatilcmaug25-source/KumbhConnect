package com.kumbhconnect.api.service;

import com.kumbhconnect.api.dto.DonationCreateDto;
import com.kumbhconnect.api.dto.DonationResponseDto;
import com.kumbhconnect.api.model.Donation;
import java.util.List;

public interface DonationService {

    DonationResponseDto create(DonationCreateDto dto);

    byte[] generateInvoice(Long donationId);

    List<Donation> getAllDonations();
}
