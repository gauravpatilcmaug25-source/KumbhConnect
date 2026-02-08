package com.kumbhconnect.api.config;

import java.io.IOException;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

	private final JwtUtil jwtUtil;
	private final com.kumbhconnect.api.repository.UserRepository userRepository;

	public JwtFilter(JwtUtil jwtUtil, com.kumbhconnect.api.repository.UserRepository userRepository) {
		this.jwtUtil = jwtUtil;
		this.userRepository = userRepository;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {

		String header = request.getHeader("Authorization");

		if (header != null && header.startsWith("Bearer ")) {
			try {
				String token = header.substring(7);
				Claims claims = jwtUtil.extractClaims(token);

				String email = claims.getSubject();
				String role = (String) claims.get("role");

				if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
					
					com.kumbhconnect.api.model.User user = userRepository.findByEmail(email).orElse(null);

					if (user != null && user.isActive()) {
						var auth = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
								email, null,
								java.util.List
										.of(new org.springframework.security.core.authority.SimpleGrantedAuthority(
												"ROLE_" + role)));
						SecurityContextHolder.getContext().setAuthentication(auth);
					} else {
						System.out.println(
								" JWT Filter: Authentication rejected. User is either not found or not active: "
										+ email);
					}
				}
			} catch (io.jsonwebtoken.ExpiredJwtException ex) {
				
				System.out.println(" JWT Token expired: " + ex.getMessage());
			} catch (Exception ex) {
				// Token is invalid for some other reason
				System.err.println("JWT Validation error: " + ex.getMessage());
			}
		}

		chain.doFilter(request, response);
	}

}
