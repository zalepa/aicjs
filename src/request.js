/**
 * @typedef {Object} RequestOptions
 * @property {Record<string, any>} [params] - Query parameters
 * @property {Record<string, string>} [headers] - Additional headers
 */

/**
 * @typedef {Object} PaginationInfo
 * @property {number} total - Total number of records
 * @property {number} limit - Records per page
 * @property {number} offset - Current offset
 * @property {number} current_page - Current page number
 * @property {number} total_pages - Total number of pages
 * @property {string|null} prev_url - URL for previous page
 * @property {string|null} next_url - URL for next page
 */

/**
 * @typedef {Object} ApiResponse
 * @property {PaginationInfo} [pagination] - Pagination info (for list endpoints)
 * @property {Object|Object[]} data - Response data
 * @property {Object} [info] - License and version info
 * @property {Object} [config] - API configuration (IIIF URL, website URL)
 */

/**
 * Custom error class for API errors
 */
class ArticError extends Error {
  /**
   * @param {string} message - Error message
   * @param {number} [status] - HTTP status code
   * @param {Object} [body] - Response body
   */
  constructor(message, status, body) {
    super(message);
    this.name = 'ArticError';
    this.status = status;
    this.body = body;
  }
}

/**
 * Builds a query string from parameters object
 * @param {Record<string, any>} params - Parameters to serialize
 * @returns {string} Query string (without leading ?)
 */
function buildQueryString(params) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (Array.isArray(value)) {
      // Arrays are comma-separated (e.g., fields, ids)
      searchParams.set(key, value.join(','));
    } else if (typeof value === 'object') {
      // Objects are JSON-encoded (e.g., query for Elasticsearch DSL)
      searchParams.set(key, JSON.stringify(value));
    } else {
      searchParams.set(key, String(value));
    }
  }

  return searchParams.toString();
}

/**
 * Creates a request function bound to a base configuration
 * @param {Object} config
 * @param {string} config.baseUrl - Base URL for API requests
 * @param {Record<string, string>} config.headers - Default headers
 * @param {Record<string, any>} config.defaultParams - Default query parameters
 * @returns {function(string, RequestOptions?): Promise<ApiResponse>}
 */
function createRequester(config) {
  const { baseUrl, headers: defaultHeaders, defaultParams } = config;

  /**
   * Makes a request to the API
   * @param {string} path - API path (e.g., '/artworks')
   * @param {RequestOptions} [options] - Request options
   * @returns {Promise<ApiResponse>}
   */
  async function request(path, options = {}) {
    const { params = {}, headers = {} } = options;

    // Merge default params with request-specific params
    const mergedParams = { ...defaultParams, ...params };

    // Build URL
    let url = `${baseUrl}${path}`;
    const queryString = buildQueryString(mergedParams);
    if (queryString) {
      url += `?${queryString}`;
    }

    // Merge headers
    const mergedHeaders = {
      ...defaultHeaders,
      ...headers,
    };

    const response = await fetch(url, {
      method: 'GET',
      headers: mergedHeaders,
    });

    // Parse response body
    let body;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      body = await response.json();
    } else {
      body = await response.text();
    }

    // Handle errors
    if (!response.ok) {
      const message = typeof body === 'object' && body.error
        ? body.error
        : `Request failed with status ${response.status}`;
      throw new ArticError(message, response.status, body);
    }

    return body;
  }

  return request;
}

module.exports = {
  createRequester,
  buildQueryString,
  ArticError,
};
