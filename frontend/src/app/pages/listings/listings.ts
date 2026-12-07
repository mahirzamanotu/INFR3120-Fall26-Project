// The Listings page. It shows every listing as a card.
// The owner of a listing also sees Edit and Delete buttons on it.

import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ListingService } from '../../services/listing.service';
import { AuthService } from '../../services/auth.service';
import { Listing } from '../../models';

@Component({
  selector: 'app-listings',
  imports: [RouterLink, CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './listings.html'
})
export class Listings implements OnInit {
  private listingService = inject(ListingService);
  protected auth = inject(AuthService);

  protected listings = signal<Listing[]>([]);
  protected loading = signal(true);
  protected errorMessage = signal('');

  // The text typed in the search box.
  protected search = signal('');

  // The listings that match the search. It updates by itself as the user types.
  protected filtered = computed(() => {
    const text = this.search().toLowerCase().trim();
    return this.listings().filter(
      (l) => l.title.toLowerCase().includes(text) || l.description.toLowerCase().includes(text)
    );
  });

  ngOnInit(): void {
    this.listingService.getAll().subscribe({
      next: (listings) => {
        this.listings.set(listings);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load listings. The server may be waking up, so try again in a minute.');
        this.loading.set(false);
      }
    });
  }

  // Returns the username of the person who posted the listing.
  sellerName(listing: Listing): string {
    return typeof listing.owner === 'object' && listing.owner ? listing.owner.username : 'A student';
  }

  // True if the logged-in user posted this listing.
  isMine(listing: Listing): boolean {
    const user = this.auth.currentUser();
    const ownerId = typeof listing.owner === 'object' && listing.owner ? listing.owner._id : listing.owner;
    return !!user && ownerId === user.id;
  }

  // Deletes a listing after the user confirms.
  deleteListing(listing: Listing): void {
    if (!confirm(`Delete "${listing.title}"? This can't be undone.`)) {
      return;
    }
    this.listingService.delete(listing._id).subscribe({
      // Removes the deleted listing from the page without reloading.
      next: () => this.listings.update((all) => all.filter((l) => l._id !== listing._id)),
      error: (err) => this.errorMessage.set(err.error?.message || 'Could not delete the listing.')
    });
  }
}