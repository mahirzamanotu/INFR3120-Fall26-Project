// This file lists every page in the app and the address that opens it.

import { Routes } from '@angular/router';

import { authGuard } from './auth.guard';
import { Home } from './pages/home/home';
import { Listings } from './pages/listings/listings';
import { ListingForm } from './pages/listing-form/listing-form';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home, title: 'CampusMarket' },
  { path: 'listings', component: Listings, title: 'Listings | CampusMarket' },

  // canActivate runs the guard first. Logged-out users are sent to Login instead.
  { path: 'listings/new', component: ListingForm, canActivate: [authGuard], title: 'Post a Listing | CampusMarket' },
  { path: 'listings/:id/edit', component: ListingForm, canActivate: [authGuard], title: 'Edit Listing | CampusMarket' },

  { path: 'login', component: Login, title: 'Log In | CampusMarket' },
  { path: 'register', component: Register, title: 'Register | CampusMarket' },

  // "**" matches any address not listed above.
  { path: '**', component: NotFound, title: 'Page Not Found | CampusMarket' }
];