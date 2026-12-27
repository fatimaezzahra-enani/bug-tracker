import { Component, OnInit, signal, computed, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket';
import { Ticket } from '../../models/ticket.model';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-ticket-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './ticket-list.html',
  styleUrl: './ticket-list.css'
})
export class TicketListComponent implements OnInit {
  tickets = signal<Ticket[]>([]);
  searchTerm = signal<string>('');
  selectedFilter = signal<string>('ALL');
  sortField = signal<string>('id');
  sortDirection = signal<'asc' | 'desc'>('asc');
  toast = signal<{ message: string; type: 'success' | 'error' } | null>(null);
  darkMode = signal<boolean>(false);
  assigneeFilter = signal<string>('ALL');
  newTicket: Ticket = { title: '', description: '', status: 'OPEN', priority: 'MEDIUM', assignee: 'Alice' };
  errorMessage: string = '';
  ticketToDeleteId: number | null = null;
  editingTicketId: number | null = null;

  developers = signal<string[]>([
  'Alice',
  'Sara',
  'Charlie',
  'David',
  'Rayan'
]);

protected readonly authService = inject(AuthService);
protected readonly themeService = inject(ThemeService);
@ViewChild('formSection') formSection?: ElementRef<HTMLElement>;

  constructor(private ticketService: TicketService) { }

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.ticketService.getTickets().subscribe({
      next: (data) => { 
        this.tickets.set(data || []);
      },
      error: (err) => { 
        this.errorMessage = 'Impossible de charger les tickets depuis le serveur.';
      }
    });
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.newTicket.title || this.newTicket.title.trim() === '') {
      this.errorMessage = 'Le titre du bug est obligatoire !';
      return;
    }

    if (this.editingTicketId !== null) {
      this.ticketService.updateTicket(this.editingTicketId, this.newTicket).subscribe({
        next: (updatedTicket) => {

          this.tickets.update(list => list.map(t => t.id === this.editingTicketId ? updatedTicket : t));
          this.showToast('Ticket enregistré avec succès !');        

          this.cancelEdit(); 
        requestAnimationFrame(() => {
      const row = document.getElementById(`ticket-${updatedTicket.id}`);
      row?.scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (row) {
        row.classList.remove('highlighted-row');
        void row.offsetWidth; 
        row.classList.add('highlighted-row');
        setTimeout(() => row.classList.remove('highlighted-row'), 1600);
      }
    });
        },
        error: (err) => {
        this.showToast('Erreur lors de la mise à jour du ticket.', 'error');  
      }
      });
    } 
    else {
      this.ticketService.createTicket(this.newTicket).subscribe({
        next: (createdTicket) => {

          this.tickets.update(list => [...list, createdTicket]);
          this.newTicket = { title: '', description: '', status: 'OPEN', priority: 'MEDIUM', assignee: 'Alice' };
          this.showToast('Ticket enregistré avec succès !');        
        },
        error: (err) => {
          this.showToast('Erreur lors de la création du ticket.', 'error');
        }
      });
    }
  }

  promptDelete(id: number | undefined): void {
    if (id === undefined) return;
    this.ticketToDeleteId = id;
  }

  cancelDelete(): void {
    this.ticketToDeleteId = null;
  }

  executeDelete(): void {
    if (this.ticketToDeleteId === null) return;
    const id = this.ticketToDeleteId;

    this.ticketService.deleteTicket(id).subscribe({
      next: () => {
        this.tickets.update(list => list.filter(ticket => Number(ticket.id) !== Number(id)));
        this.ticketToDeleteId = null;
        this.showToast('Ticket supprimé avec succès !');
      },
      error: (err) => {
        this.showToast('Erreur lors de la suppression du ticket.', 'error');
        this.ticketToDeleteId = null;
      }
    });
  }

  startEdit(ticket: Ticket): void {
    if (ticket.id === undefined) return;
    this.editingTicketId = ticket.id;
    this.newTicket = { ...ticket }; 
    this.formSection?.nativeElement.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });

  this.formSection?.nativeElement.querySelector('input')?.focus()
  }

  cancelEdit(): void {
    this.editingTicketId = null;
    this.newTicket = { title: '', description: '', status: 'OPEN', priority: 'MEDIUM',assignee: 'Alice'};  
  }


filteredTickets = computed(() => {
  const currentFilter = this.selectedFilter();
  const search = this.searchTerm().toLowerCase();
  const field = this.sortField();
  const direction = this.sortDirection();
  const currentAssigneeFilter = this.assigneeFilter();

  //  Filtrage par statut et recherche textuelle
  const filtered = this.tickets().filter(ticket => {
    const matchesStatus = currentFilter === 'ALL' || ticket.status === currentFilter;
    const title = ticket.title ? ticket.title.toLowerCase() : '';
    const description = ticket.description ? ticket.description.toLowerCase() : '';
    const rawAssignee = (ticket.assignee || '').trim();
    const assigneeLower = rawAssignee.toLowerCase();
    const matchesAssignee =
    currentAssigneeFilter === 'ALL' ||
    (currentAssigneeFilter === 'UNASSIGNED' && !rawAssignee) ||
    rawAssignee.toLowerCase() === currentAssigneeFilter.toLowerCase();

    return matchesStatus && matchesAssignee && (title.includes(search) || description.includes(search)|| assigneeLower.includes(search));
  });

  //  Tri dynamique de la liste filtrée
  return filtered.sort((a, b) => {
  let valA: any = a[field as keyof Ticket] ?? '';
  let valB: any = b[field as keyof Ticket] ?? '';


  if (field === 'assignee') {
    const isUnassignedA = !String(valA).trim();
    const isUnassignedB = !String(valB).trim();

    if (isUnassignedA && !isUnassignedB) return 1; 
    if (!isUnassignedA && isUnassignedB) return -1; 
    if (isUnassignedA && isUnassignedB) return 0;  

    valA = String(valA).trim().toLowerCase();
    valB = String(valB).trim().toLowerCase();
  }
  else if (field === 'priority') {
    const priorityOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    valA = priorityOrder[String(valA).toUpperCase()] || 0;
    valB = priorityOrder[String(valB).toUpperCase()] || 0;
  }
  else if (field === 'id') {
    valA = Number(valA) || 0;
    valB = Number(valB) || 0;
  }
  else {
    valA = String(valA).toLowerCase();
    valB = String(valB).toLowerCase();
  }

  if (valA < valB) return direction === 'asc' ? -1 : 1;
  if (valA > valB) return direction === 'asc' ? 1 : -1;
  return 0;
});
});

setSort(field: string): void {
  if (this.sortField() === field) {
    this.sortDirection.update(dir => dir === 'asc' ? 'desc' : 'asc');
  } else {
    this.sortField.set(field);
    this.sortDirection.set('asc');
  }
}


  statusFilter = computed(() => {
    const all = this.tickets();
    const total = all.length;
    const open = all.filter(t => t.status === 'OPEN').length;
    const inProgress = all.filter(t => t.status === 'IN_PROGRESS').length;
    const resolved = all.filter(t => t.status === 'RESOLVED').length;
    const highPriority = all.filter(t => t.priority === 'HIGH' && t.status !== 'RESOLVED').length;
    
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    return {
      total,
      open,
      inProgress,
      resolved,
      highPriority,
      resolutionRate
    };
  });

  setFilter(status: string): void {
    this.selectedFilter.set(status);
  }

  showToast(message: string, type: 'success' | 'error' = 'success') {
  this.toast.set({ message, type });
  setTimeout(() => {
    if (this.toast()?.message === message) {
      this.toast.set(null);
    }
  }, 3000);
}

toggleDarkMode() {
this.themeService.toggleTheme();}

hasActiveFilters = computed(() =>
  this.selectedFilter() !== 'ALL' ||
  this.assigneeFilter() !== 'ALL' ||
  this.searchTerm().trim() !== ''
);

resetFilters(): void {
  this.selectedFilter.set('ALL');
  this.assigneeFilter.set('ALL');
  this.searchTerm.set('');
}

logout(): void {
  this.authService.logout();
}

}