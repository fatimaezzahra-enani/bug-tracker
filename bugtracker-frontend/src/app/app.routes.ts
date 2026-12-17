import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { Login } from './components/login/login';
import { TicketListComponent } from './components/ticket-list/ticket-list';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: TicketListComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];