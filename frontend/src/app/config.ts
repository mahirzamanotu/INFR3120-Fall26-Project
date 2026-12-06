// This file holds the address of the back end (the API).

// When the site runs on this computer (localhost), it talks to the API on this computer.
// When the site runs online, it talks to the API deployed on Render.
const isLocal = window.location.hostname === 'localhost';

export const API_URL = isLocal
  ? 'http://localhost:3000/api'
  : 'https://YOUR-RENDER-API.onrender.com/api';