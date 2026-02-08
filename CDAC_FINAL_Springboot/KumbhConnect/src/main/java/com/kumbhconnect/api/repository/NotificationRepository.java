package com.kumbhconnect.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.kumbhconnect.api.model.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
}
