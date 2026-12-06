// This file describes the shape of the data the API sends and receives.
// TypeScript uses these "interfaces" to catch mistakes, like a misspelled field name.

// A logged-in user. The password is never sent to the front end.
export interface User {
  id: string;
  username: string;
  email: string;
}

// What the API sends back after a successful login or register.
export interface AuthResponse {
  token: string;
  user: User;
}

// One listing, as the API sends it.
export interface Listing {
  _id: string;
  title: string;
  price: number;
  condition: string;
  description: string;
  sellerEmail: string;
  // On the listings page, owner holds the id and username.
  // On a single listing, owner is just the id.
  owner?: { _id: string; username: string } | string | null;
  createdAt: string;
}

// The fields a user fills in on the listing form.
export interface ListingInput {
  title: string;
  price: number | null;
  condition: string;
  description: string;
}