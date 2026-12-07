// This is the main component. It holds the navigation bar, the footer,
// and the <router-outlet> where each page is shown.

import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html'
})
export class App {
  // The template uses auth to decide which links to show.
  protected auth = inject(AuthService);

  // menuOpen is true when the mobile menu is open.
  protected menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  // Closes the mobile menu after a link is clicked.
  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}