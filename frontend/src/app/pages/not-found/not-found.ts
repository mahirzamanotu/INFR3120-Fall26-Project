// This page shows when the address does not match any page.

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  // A short page can keep its HTML right here instead of in a separate file.
  template: `
    <section class="section">
      <div class="container narrow center">
        <h1>Page not found</h1>
        <p class="muted">The page you are looking for does not exist.</p>
        <a routerLink="/" class="btn">Back to Home</a>
      </div>
    </section>
  `
})
export class NotFound {}
