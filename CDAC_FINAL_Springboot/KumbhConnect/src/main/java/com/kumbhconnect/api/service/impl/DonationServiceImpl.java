package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.kumbhconnect.api.dto.DonationCreateDto;
import com.kumbhconnect.api.dto.DonationResponseDto;
import com.kumbhconnect.api.model.Donation;
import com.kumbhconnect.api.repository.DonationRepository;
import com.kumbhconnect.api.service.DonationService;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DonationServiceImpl implements DonationService {

    private final DonationRepository repository;

    @Override
    public DonationResponseDto create(DonationCreateDto dto) {
        Donation d = new Donation(null, dto.getDonorName(), dto.getMobileNumber(),
                dto.getAddress(), dto.getAmount(), "PAY123", LocalDateTime.now());
        repository.save(d);
        return new DonationResponseDto(d.getId(), d.getDonorName(), d.getAmount(), d.getPaymentId());
    }

    @Override
    public byte[] generateInvoice(Long donationId) {
        Donation donation = repository.findById(donationId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);

            document.open();

            Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font headerFont = new Font(Font.HELVETICA, 12, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 12, Font.NORMAL);

            document.add(new Paragraph("KumbhConnect - Donation Receipt", titleFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Receipt ID: " + donation.getId(), normalFont));
            document.add(new Paragraph("Date: " + donation.getCreatedAt(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Donor Details:", headerFont));
            document.add(new Paragraph("Name: " + donation.getDonorName(), normalFont));
            document.add(new Paragraph("Mobile: " + donation.getMobileNumber(), normalFont));
            document.add(new Paragraph("Address: " + donation.getAddress(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Donation Amount: ₹" + donation.getAmount(), headerFont));
            document.add(new Paragraph("Payment ID: " + donation.getPaymentId(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Thank you for your generous contribution to the Divine Cause.", normalFont));
            document.add(new Paragraph("May you receive the blessings of the Kumbh.", normalFont));

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error generating PDF invoice: " + e.getMessage());
        }
    }

    @Override
    public java.util.List<Donation> getAllDonations() {
        return repository.findAll();
    }
}
