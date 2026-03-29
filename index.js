/**
 * Art Institute of Chicago API Client
 *
 * A JavaScript wrapper for the Art Institute of Chicago's public API.
 *
 * @example
 * const { createClient } = require('aicjs');
 *
 * const client = createClient({
 *   userAgent: 'My App (myemail@example.com)',
 * });
 *
 * // List artworks
 * const response = await client.artworks.list({ limit: 10 });
 * console.log(response.data);
 *
 * // Get a specific artwork
 * const artwork = await client.artworks.get(129884);
 * console.log(artwork.data.title);
 *
 * // Search artworks
 * const results = await client.artworks.search({ q: 'monet' });
 * console.log(results.data);
 *
 * @module aicjs
 */

const { createClient, ArticError } = require('./src/client');

module.exports = {
  createClient,
  ArticError,
};
