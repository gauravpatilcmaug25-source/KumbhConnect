package com.kumbhconnect.api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.kumbhconnect.api.dto.SOSCreateDto;
import com.kumbhconnect.api.dto.SOSResponseDto;
import com.kumbhconnect.api.dto.SOSStatusUpdateDto;
import com.kumbhconnect.api.service.SOSService;

@RestController
@RequestMapping("/api/sos")
public class SOSController {

    private final SOSService service;

    public SOSController(SOSService service) {
        this.service = service;
    }

    // CREATE SOS
    @PostMapping
    public ResponseEntity<?> create(@RequestBody SOSCreateDto dto) {
        try {
            System.out.println("Received SOS payload: " + dto);
            if (dto.getUserId() == null || dto.getUserId() <= 0) {
                return ResponseEntity.badRequest().body("Invalid userId");
            }
            if (dto.getEmergencyType() == null || dto.getEmergencyType().isEmpty()) {
                return ResponseEntity.badRequest().body("Emergency type required");
            }
            SOSResponseDto response = service.createSOS(dto);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ SOS Creation Error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to create SOS: " + e.getMessage());
        }
    }

    // GET ALL SOS
    @GetMapping
    public ResponseEntity<List<SOSResponseDto>> getAll() {
        return ResponseEntity.ok(service.getAllSOS());
    }

    // GET SOS BY USER
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SOSResponseDto>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getSOSByUser(userId));
    }

    // UPDATE STATUS
    @PutMapping("/{id}/status")
    public ResponseEntity<String> update(@PathVariable Long id,
                                         @RequestBody SOSStatusUpdateDto dto) {
        service.updateStatus(id, dto.getStatus());
        return ResponseEntity.ok("Status updated");
    }

    // DELETE SOS
    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        service.deleteSOS(id);
        return ResponseEntity.ok("SOS deleted");
    }
}
