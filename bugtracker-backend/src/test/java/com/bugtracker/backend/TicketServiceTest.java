package com.bugtracker.backend;

import com.bugtracker.backend.model.Ticket;
import com.bugtracker.backend.repository.TicketRepository;
import com.bugtracker.backend.service.TicketService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @InjectMocks
    private TicketService ticketService;

    @Test
    void findAll_shouldReturnTickets() {
        Ticket t1 = new Ticket();
        t1.setId(1L);
        t1.setTitle("Bug login");
        when(ticketRepository.findAll()).thenReturn(List.of(t1));

        List<Ticket> result = ticketService.getAllTickets();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTitle()).isEqualTo("Bug login");
        verify(ticketRepository, times(1)).findAll();
    }

    @Test
    void create_shouldSaveAndReturnTicket() {
        Ticket input = new Ticket();
        input.setTitle("Erreur 500");

        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> {
            Ticket saved = inv.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        Ticket created = ticketService.saveTicket(input);

        assertThat(created.getId()).isEqualTo(10L);
        assertThat(created.getTitle()).isEqualTo("Erreur 500");
        verify(ticketRepository).save(input);
    }

    @Test
    void delete_whenNotFound_shouldThrow() {
        when(ticketRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> ticketService.deleteTicket(99L))
                .isInstanceOf(RuntimeException.class);

        verify(ticketRepository, never()).deleteById(any());
    }
}