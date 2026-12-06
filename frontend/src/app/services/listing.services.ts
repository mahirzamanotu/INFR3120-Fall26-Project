// This service sends every listing request to the API.
// The pages call these functions instead of talking to the API themselves.

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from '../config';
import { Listing, ListingInput } from '../models';

@Injectable({ providedIn: 'root' })
export class ListingService {
  private http = inject(HttpClient);
  private url = `${API_URL}/listings`;

  // Gets every listing, newest first.
  getAll(): Observable<Listing[]> {
    return this.http.get<Listing[]>(this.url);
  }

  // Gets one listing. The Edit page uses this to fill in the form.
  getOne(id: string): Observable<Listing> {
    return this.http.get<Listing>(`${this.url}/${id}`);
  }

  // Gets the allowed conditions for the dropdown, like "New" and "Good".
  getConditions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.url}/conditions`);
  }

  // Creates a listing. The user must be logged in.
  create(listing: ListingInput): Observable<Listing> {
    return this.http.post<Listing>(this.url, listing);
  }

  // Updates a listing. Only its owner can do this.
  update(id: string, listing: ListingInput): Observable<Listing> {
    return this.http.put<Listing>(`${this.url}/${id}`, listing);
  }

  // Deletes a listing. Only its owner can do this.
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}