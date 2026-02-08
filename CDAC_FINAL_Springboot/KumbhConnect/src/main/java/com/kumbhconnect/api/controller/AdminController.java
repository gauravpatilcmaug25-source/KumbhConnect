package com.kumbhconnect.api.controller;
//i am here 
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kumbhconnect.api.model.Donation;
import com.kumbhconnect.api.model.Order;
import com.kumbhconnect.api.model.User;
import com.kumbhconnect.api.repository.DonationRepository;
import com.kumbhconnect.api.repository.OrderRepository;
import com.kumbhconnect.api.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final OrderRepository orderRepo;
    private final DonationRepository donationRepo;

    public AdminController(UserRepository userRepo,
                           OrderRepository orderRepo,
                           DonationRepository donationRepo) {
        this.userRepo = userRepo;
        this.orderRepo = orderRepo;
        this.donationRepo = donationRepo;
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> users() {
        return ResponseEntity.ok(userRepo.findAll());
    }

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> orders() {
        return ResponseEntity.ok(orderRepo.findAll());
    }

    @GetMapping("/donations")
    public ResponseEntity<List<Donation>> donations() {
        return ResponseEntity.ok(donationRepo.findAll());
    }
}