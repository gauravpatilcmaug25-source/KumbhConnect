package com.kumbhconnect.api.service;

import com.kumbhconnect.api.dto.AuthResponseDto;
import com.kumbhconnect.api.dto.LoginRequestDto;
import com.kumbhconnect.api.dto.RegisterRequestDto;

public interface AuthService {

    AuthResponseDto login(LoginRequestDto dto);

    AuthResponseDto register(RegisterRequestDto dto);

    AuthResponseDto verifyOTP(String email, String otp);
}
