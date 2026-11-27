package com.bugtracker.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bugtracker.backend.model.Ticket;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
}