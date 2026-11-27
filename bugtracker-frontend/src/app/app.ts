import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TicketListComponent } from './components/ticket-list/ticket-list';

@Component({
  selector: 'app-root',
  imports: [TicketListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('bugtracker-frontend');
}
