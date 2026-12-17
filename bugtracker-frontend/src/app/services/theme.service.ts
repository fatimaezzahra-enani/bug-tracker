import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT } from '@angular/core';

const THEME_KEY = 'bugtracker_dark_mode';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly isDarkMode = signal<boolean>(this.readInitialTheme());

  constructor() {
    effect(() => {
      const dark = this.isDarkMode();
      if (this.isBrowser) {
        localStorage.setItem(THEME_KEY, String(dark));
        this.document.body.classList.toggle('dark-mode', dark);
      }
    });
  }

  toggleTheme(): void {
    this.isDarkMode.update(v => !v);
  }

  private readInitialTheme(): boolean {
    if (!this.isBrowser) {
      return false;
    }
    return localStorage.getItem(THEME_KEY) === 'true';
  }
}