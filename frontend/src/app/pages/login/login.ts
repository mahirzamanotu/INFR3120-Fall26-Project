// The Login page.

import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  // If the guard sent the user here, this holds the page they wanted.
  readonly returnUrl = input<string>();

  protected email = '';
  protected password = '';
  protected loading = signal(false);
  protected errorMessage = signal('');

  submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.login(this.email, this.password).subscribe({
      // Logged in: go to the page they wanted, or the listings page.
      next: () => this.router.navigateByUrl(this.returnUrl() || '/listings'),
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Could not reach the server. Please try again.');
      }
    });
  }
}