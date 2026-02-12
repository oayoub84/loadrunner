/**
 * Demo Express Application
 */

import express from 'express';
import * as path from 'path';

const app = express();

// Serve static files from the 'assets' directory
app.use(express.static(path.join(__dirname, 'assets')));

// Explicit routes for pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'index.html'));
});

app.get('/properties', (req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'properties.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'contact.html'));
});

// API endpoint for properties
app.get('/api/properties', (req, res) => {
  const properties = [
    {
      id: 1,
      title: 'Luxury Villa',
      price: 5000000,
      location: 'Beverly Hills',
      description: 'A stunning 5-bedroom villa with a pool and ocean view.'
    },
    {
      id: 2,
      title: 'Modern Apartment',
      price: 1200000,
      location: 'New York City',
      description: 'A chic 2-bedroom apartment in the heart of Manhattan.'
    },
    {
      id: 3,
      title: 'Cozy Cottage',
      price: 350000,
      location: 'Lake Tahoe',
      description: 'A perfect getaway cottage near the lake.'
    },
    {
      id: 4,
      title: 'Spacious Family Home',
      price: 850000,
      location: 'Austin, TX',
      description: 'Large backyard, 4 bedrooms, close to schools.'
    },
    {
      id: 5,
      title: 'Downtown Loft',
      price: 600000,
      location: 'Chicago, IL',
      description: 'Industrial style loft with high ceilings.'
    }
  ];
  res.json(properties);
});

// Fallback to index.html for any other requests (optional, for SPA-like navigation if needed, but not strictly required here)
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'assets', 'index.html'));
// });

const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  // console.log(`Listening at http://localhost:${port}`);
});
server.on('error', console.error);
