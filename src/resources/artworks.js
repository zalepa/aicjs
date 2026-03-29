/**
 * @typedef {Object} ArtworksListOptions
 * @property {number} [page] - Page number (1-based, default: 1)
 * @property {number} [limit] - Records per page (max: 100, default: 12)
 * @property {string|string[]} [fields] - Fields to return
 * @property {string|number[]} [ids] - Specific artwork IDs to retrieve
 * @property {string|string[]} [include] - Subresources to embed (artist_pivots, dates, place_pivots, sites)
 */

/**
 * @typedef {Object} ArtworksSearchOptions
 * @property {string} [q] - Full-text search query
 * @property {Object} [query] - Elasticsearch Query DSL
 * @property {string} [sort] - Sort field
 * @property {number} [from] - Offset for results
 * @property {number} [size] - Number of results
 * @property {string|string[]} [fields] - Fields to return
 * @property {string|string[]} [facets] - Aggregation facets
 */

/**
 * @typedef {Object} Artwork
 * @property {number} id - Unique identifier
 * @property {string} title - Artwork title
 * @property {string|null} alt_titles - Alternative titles
 * @property {string|null} image_id - IIIF image identifier
 * @property {string[]} alt_image_ids - Alternative image IDs
 * @property {boolean} is_public_domain - Whether the artwork is public domain
 * @property {string} api_model - Resource type
 * @property {string} api_link - Link to this resource
 * @property {string|null} artist_display - Artist display string
 * @property {string|null} date_display - Date display string
 * @property {string|null} main_reference_number - Accession number
 * @property {string|null} description - Artwork description (CC-By licensed)
 */

/**
 * Creates the artworks resource
 * @param {function} request - Request function from client
 * @returns {Object} Artworks resource methods
 */
function createArtworksResource(request) {
  return {
    /**
     * List artworks
     * @param {ArtworksListOptions} [options] - List options
     * @returns {Promise<{pagination: Object, data: Artwork[], info: Object, config: Object}>}
     */
    async list(options = {}) {
      const params = {};

      if (options.page !== undefined) {
        params.page = options.page;
      }
      if (options.limit !== undefined) {
        params.limit = options.limit;
      }
      if (options.fields !== undefined) {
        params.fields = options.fields;
      }
      if (options.ids !== undefined) {
        params.ids = options.ids;
      }
      if (options.include !== undefined) {
        params.include = options.include;
      }

      return request('/artworks', { params });
    },

    /**
     * Get a single artwork by ID
     * @param {number|string} id - Artwork ID
     * @param {Object} [options] - Options
     * @param {string|string[]} [options.fields] - Fields to return
     * @param {string|string[]} [options.include] - Subresources to embed
     * @returns {Promise<{data: Artwork, info: Object, config: Object}>}
     */
    async get(id, options = {}) {
      const params = {};

      if (options.fields !== undefined) {
        params.fields = options.fields;
      }
      if (options.include !== undefined) {
        params.include = options.include;
      }

      return request(`/artworks/${id}`, { params });
    },

    /**
     * Search artworks
     * @param {ArtworksSearchOptions} [options] - Search options
     * @returns {Promise<{pagination: Object, data: Artwork[], info: Object, config: Object}>}
     */
    async search(options = {}) {
      const params = {};

      if (options.q !== undefined) {
        params.q = options.q;
      }
      if (options.query !== undefined) {
        params.query = options.query;
      }
      if (options.sort !== undefined) {
        params.sort = options.sort;
      }
      if (options.from !== undefined) {
        params.from = options.from;
      }
      if (options.size !== undefined) {
        params.size = options.size;
      }
      if (options.fields !== undefined) {
        params.fields = options.fields;
      }
      if (options.facets !== undefined) {
        params.facets = options.facets;
      }

      return request('/artworks/search', { params });
    },
  };
}

module.exports = {
  createArtworksResource,
};
