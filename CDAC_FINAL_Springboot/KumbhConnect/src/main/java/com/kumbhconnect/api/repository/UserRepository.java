package com.kumbhconnect.api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kumbhconnect.api.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
}
