package com.kumbhconnect.api.service.impl;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.kumbhconnect.api.config.JwtUtil;
import com.kumbhconnect.api.dto.AuthResponseDto;
import com.kumbhconnect.api.dto.LoginRequestDto;
import com.kumbhconnect.api.dto.RegisterRequestDto;
import com.kumbhconnect.api.exception.BadRequestException;
import com.kumbhconnect.api.exception.UnauthorizedException;
import com.kumbhconnect.api.model.User;
import com.kumbhconnect.api.repository.UserRepository;
import com.kumbhconnect.api.service.AuthService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    public AuthResponseDto login(LoginRequestDto dto) {
        try {
            System.out.println(" Login attempt for email: " + dto.getEmail());

            User user = userRepository.findByEmail(dto.getEmail())
                    .orElseThrow(() -> {
                        System.out.println("User not found: " + dto.getEmail());
                        return new UnauthorizedException("User not found");
                    });

            boolean passwordMatch = passwordEncoder.matches(dto.getPassword(), user.getPassword());
            System.out.println(
                    "Password check for " + dto.getEmail() + ": " + (passwordMatch ? "MATCH" : "NO MATCH"));

            if (!passwordMatch) {
                System.out.println("Password mismatch for user: " + dto.getEmail());
                throw new UnauthorizedException("Invalid password");
            }

            if (!user.isActive()) {
                System.out.println("User account is not verified: " + dto.getEmail());
                throw new UnauthorizedException("Please verify your account using the OTP sent to your email.");
            }

            String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
            System.out.println(" Login successful for: " + dto.getEmail() + " | Role: " + user.getRole());
            return new AuthResponseDto(token, user.getRole(), user.getId());
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            System.err.println("Unexpected error in login: " + ex.getMessage());
            ex.printStackTrace();
            throw new RuntimeException("Login failed: " + ex.getMessage(), ex);
        }
    }

    @Override
    public AuthResponseDto register(RegisterRequestDto dto) {
        try {
            System.out.println("Register attempt for email: " + dto.getEmail());

            if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
                System.out.println("Email already exists: " + dto.getEmail());
                throw new BadRequestException("Email already exists");
            }

            User user = new User();
            user.setName(dto.getName());
            user.setEmail(dto.getEmail());
            user.setMobileNumber(dto.getMobileNumber());

            // Default role is DEVOTEE if not specified
            String role = dto.getRole() != null && !dto.getRole().isEmpty() ? dto.getRole() : "DEVOTEE";
            user.setRole(role);

            String encodedPassword = passwordEncoder.encode(dto.getPassword());
            user.setPassword(encodedPassword);
            user.setActive(false); // MUST be inactive until OTP is verified
            user.setCreatedAt(LocalDateTime.now());

            // Generate OTP
            String otp = String.valueOf((int) (Math.random() * 900000) + 100000);
            user.setOtp(otp);

            User savedUser = userRepository.save(user);
            System.out.println(
                    "User created (pending verification): " + savedUser.getEmail() + " [Role: " + role + "]");

            // Determine where to send OTP
            String targetEmail = dto.getEmail();
            if (role.equalsIgnoreCase("ADMIN") || role.equalsIgnoreCase("AUTHORITY")) {
                targetEmail = "gaurav.patil.cmaug25@gmail.com";
                System.out.println("Admin/Authority registration. OTP sent to Central Manager: " + targetEmail);
            } else {
                System.out.println("Devotee registration. OTP sent to: " + targetEmail);
            }

            // Send OTP via Email
            com.kumbhconnect.api.util.EmailUtil.send(targetEmail, "Registration OTP - KumbhConnect",
                    "A new registration attempt has been made.\n\n" +
                            "Role: " + role + "\n" +
                            "User Email: " + dto.getEmail() + "\n" +
                            "OTP: " + otp + "\n\n" +
                            "Please provide this OTP on the verification screen.");

            // Return success response WITHOUT token
            return new AuthResponseDto(null, user.getRole(), savedUser.getId());
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            System.err.println("Unexpected error in register: " + ex.getMessage());
            ex.printStackTrace();
            throw new RuntimeException("Registration failed: " + ex.getMessage(), ex);
        }
    }

    @Override
    public AuthResponseDto verifyOTP(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (user.getOtp() != null && user.getOtp().equals(otp)) {
            user.setActive(true);
            user.setOtp(null); // Clear OTP after verification
            userRepository.save(user);

            String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
            return new AuthResponseDto(token, user.getRole(), user.getId());
        } else {
            throw new BadRequestException("Invalid OTP");
        }
    }
}
