const { createRequester, ArticError } = require('./request');
const { createArtworksResource } = require('./resources/artworks');

/**
 * @typedef {Object} ClientOptions
 * @property {string} [baseUrl] - Base URL for the API (default: https://api.artic.edu/api/v1)
 * @property {string} [userAgent] - Value for AIC-User-Agent header (recommended: "Project Name (contact@email.com)")
 * @property {string[]} [fields] - Default fields to return for all requests
 * @property {number} [limit] - Default limit for list requests (max: 100)
 */

const DEFAULT_BASE_URL = 'https://api.artic.edu/api/v1';

/**
 * Creates an Art Institute of Chicago API client
 * @param {ClientOptions} [options] - Client configuration options
 * @returns {ArticClient}
 */
function createClient(options = {}) {
  const {
    baseUrl = DEFAULT_BASE_URL,
    userAgent,
    fields,
    limit,
  } = options;

  // Build default headers
  const headers = {
    'Accept': 'application/json',
  };

  if (userAgent) {
    headers['AIC-User-Agent'] = userAgent;
  }

  // Build default params
  const defaultParams = {};
  if (fields) {
    defaultParams.fields = fields;
  }
  if (limit !== undefined) {
    defaultParams.limit = limit;
  }

  // Create the request function
  const request = createRequester({
    baseUrl,
    headers,
    defaultParams,
  });

  /**
   * @typedef {Object} ArticClient
   * @property {function(string, Object?): Promise<Object>} request - Raw request function
   * @property {Object} artworks - Artworks resource
   */
  const client = {
    request,
    artworks: createArtworksResource(request),
  };

  return client;
}

module.exports = {
  createClient,
  ArticError,
};
