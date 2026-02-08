package com.kumbhconnect.api.config;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {

    private final String SECRET = "KUMBH_SECRET_KEY_1234567890_VERY_SECRET_AND_LONG_KEY_FOR_JWT";
    private final long EXPIRATION = 1000 * 60 * 60 * 24; // 1 day
    private SecretKey key;

    public JwtUtil() {
        this.key = Keys.hmacShaKeyFor(SECRET.getBytes());
    }

    public String generateToken(String email, String role) {
        try {
            System.out.println("Generating JWT token for: " + email + " | Role: " + role);

            return Jwts.builder() 
                    .setSubject(email) 
                    .claim("role", role)
                    .setIssuedAt(new Date())
                    .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION))
                    .signWith(key, SignatureAlgorithm.HS256)
                    .compact();

        } catch (Exception ex) {
            System.err.println("ERROR generating token: " + ex.getMessage());
            ex.printStackTrace();
            throw new RuntimeException("Failed to generate token", ex);
        }
    }

    public Claims extractClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String getEmailFromToken(String token) {
        try {
            return extractClaims(token).getSubject();
        } catch (Exception e) {
            return null;
        }
    }

    public String getRoleFromToken(String token) {
        try {
            return (String) extractClaims(token).get("role");
        } catch (Exception e) {
            return null;
        }
    }

    public boolean isTokenExpired(String token) {
        try {
            return extractClaims(token).getExpiration().before(new Date());
        } catch (Exception ex) {
            return true;
        }
    }
}
