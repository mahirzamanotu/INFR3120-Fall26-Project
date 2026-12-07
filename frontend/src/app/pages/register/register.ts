// The Register page. It creates a new account and logs the user in.

import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html'
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected username = '';
  protected email = '';
  protected password = '';
  protected confirmPassword = '';
  protected loading = signal(false);
  protected errorMessage = signal('');
  protected fieldErrors = signal<Record<string, string>>({});

  submit(form: NgForm): void {
    // The two passwords must match before anything is sent.
    if (form.invalid || this.password !== this.confirmPassword) {
      form.control.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.fieldErrors.set({});

    this.auth.register(this.username, this.email, this.password).subscribe({
      // The account was created and the user is logged in.
      next: () => this.router.navigate(['/listings']),
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Could not reach the server. Please try again.');
        this.fieldErrors.set(err.error?.errors || {});
      }
    });
  }
}