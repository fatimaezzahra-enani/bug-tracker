package com.bugtracker.backend;


import com.bugtracker.backend.model.Ticket;
import com.bugtracker.backend.repository.TicketRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(TicketRepository repository) {
        return args -> {
        	if (repository.count() == 0) {
                Ticket ticket = new Ticket();
                ticket.setTitle("Bug d'affichage sur le bouton Login");
                ticket.setDescription("Le bouton dépasse de l'écran sur mobile.");
                ticket.setStatus("OPEN");
                ticket.setPriority("MEDIUM");
                ticket.setAssignee("Sara");
                repository.save(ticket);

                System.out.println(" Données initiales enregistrées !");
            }
        };
    }
}