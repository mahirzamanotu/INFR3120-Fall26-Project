// The home page. It shows the hero banner, how the site works,
// and a preview of the three newest listings.

import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ListingService } from '../../services/listing.service';
import { AuthService } from '../../services/auth.service';
import { Listing } from '../../models';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html'
})
export class Home implements OnInit {
  private listingService = inject(ListingService);
  protected auth = inject(AuthService);

  // The newest listings to preview. It starts empty and fills in when the API answers.
  protected latest = signal<Listing[]>([]);

  // ngOnInit runs once when the page opens.
  ngOnInit(): void {
    this.listingService.getAll().subscribe({
      // .slice(0, 3) keeps only the first three. The API already sends the newest first.
      next: (listings) => this.latest.set(listings.slice(0, 3)),
      // If the API can't be reached, the preview just stays empty.
      error: () => this.latest.set([])
    });
  }
}