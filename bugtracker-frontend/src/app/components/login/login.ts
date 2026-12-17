import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  isRegisterMode = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  name = '';
  email = '';
  password = '';

  toggleMode(): void {
    this.isRegisterMode.update((value) => !value);
    this.errorMessage.set(null);
  }

  onSubmit(): void {
    this.errorMessage.set(null);

    const trimmedEmail = this.email.trim();
    if (!trimmedEmail || !this.password) {
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (this.isRegisterMode() && !this.name.trim()) {
      this.errorMessage.set('Veuillez saisir votre nom.');
      return;
    }

    this.loading.set(true);

    const request$ = this.isRegisterMode()
      ? this.authService.register({
          name: this.name.trim(),
          email: trimmedEmail,
          password: this.password
        })
      : this.authService.login({
          email: trimmedEmail,
          password: this.password
        });

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading.set(false);
        const backendMessage = err?.error?.message;
        if (typeof backendMessage === 'string' && backendMessage.trim()) {
          this.errorMessage.set(backendMessage);
        } else if (err?.status === 0) {
          this.errorMessage.set('Impossible de joindre le serveur (vérifiez que le backend tourne sur le port 8080).');
        } else {
          this.errorMessage.set(
            this.isRegisterMode()
              ? "Échec de l'inscription. Vérifiez vos informations."
              : 'Email ou mot de passe incorrect.'
          );
        }
      }
    });
  }
}