// The listing form. One component handles both pages:
//   /listings/new        creates a new listing
//   /listings/:id/edit   updates an existing listing

import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

import { ListingService } from '../../services/listing.service';
import { AuthService } from '../../services/auth.service';
import { ListingInput } from '../../models';

@Component({
  selector: 'app-listing-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './listing-form.html'
})
export class ListingForm implements OnInit {
  private listingService = inject(ListingService);
  private auth = inject(AuthService);
  private router = inject(Router);

  // The router fills this in from the address. It is empty on the "new" page.
  readonly id = input<string>();

  // The form fields. [(ngModel)] in the template keeps these in sync with the inputs.
  protected listing: ListingInput = { title: '', price: null, condition: '', description: '' };

  protected conditions = signal<string[]>([]);
  protected isEdit = false;
  // loaded becomes true once the form is ready to show.
  // On the Edit page, that is after the saved listing arrives from the API.
  protected loaded = signal(false);
  protected saving = signal(false);
  protected errorMessage = signal('');
  // Error messages from the server, one per field.
  protected fieldErrors = signal<Record<string, string>>({});

  ngOnInit(): void {
    this.isEdit = !!this.id();
    this.loaded.set(!this.isEdit);

    // Load the dropdown options from the API.
    this.listingService.getConditions().subscribe((list) => this.conditions.set(list));

    // When editing, load the listing and put its values in the form.
    if (this.isEdit) {
      this.listingService.getOne(this.id()!).subscribe({
        next: (existing) => {
          // Only the owner may edit. The API checks this too.
          if (existing.owner !== this.auth.currentUser()?.id) {
            this.errorMessage.set('You can only edit your own listings.');
            return;
          }
          const { title, price, condition, description } = existing;
          this.listing = { title, price, condition, description };
          this.loaded.set(true);
        },
        error: () => this.errorMessage.set('This listing could not be found.')
      });
    }
  }

  // Runs when the form is submitted.
  save(form: NgForm): void {
    // If the browser checks failed, mark every field as touched so its message shows.
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.fieldErrors.set({});

    // Pick "update" or "create" depending on which page this is.
    const request = this.isEdit
      ? this.listingService.update(this.id()!, this.listing)
      : this.listingService.create(this.listing);

    request.subscribe({
      // Saved: go back to the listings page.
      next: () => this.router.navigate(['/listings']),
      // Not saved: show the server's messages.
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.message || 'Could not reach the server. Please try again.');
        this.fieldErrors.set(err.error?.errors || {});
      }
    });
  }
}