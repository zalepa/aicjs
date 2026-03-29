# aicjs

A JavaScript client for the [Art Institute of Chicago API](https://api.artic.edu/docs/).

## Installation

```bash
npm install aicjs
```

## Quick Start

```javascript
const { createClient } = require('aicjs');

const client = createClient({
  userAgent: 'My Application (contact@example.com)',
});

// List artworks
const response = await client.artworks.list({ limit: 10 });
console.log(response.data);

// Get a specific artwork
const artwork = await client.artworks.get(129884);
console.log(artwork.data.title); // "Starry Night and the Astronauts"

// Search artworks
const results = await client.artworks.search({ q: 'monet water lilies' });
console.log(results.data);
```

## Configuration

Create a client with optional configuration:

```javascript
const client = createClient({
  // Base URL (default: https://api.artic.edu/api/v1)
  baseUrl: 'https://api.artic.edu/api/v1',

  // Recommended: identify your application to the API
  userAgent: 'My App (myemail@example.com)',

  // Default fields to return for all requests
  fields: ['id', 'title', 'artist_display', 'image_id'],

  // Default pagination limit (max: 100, API default: 12)
  limit: 25,
});
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `baseUrl` | `string` | `https://api.artic.edu/api/v1` | API base URL |
| `userAgent` | `string` | - | Value for `AIC-User-Agent` header. The API recommends including your project name and contact email. |
| `fields` | `string[]` | - | Default fields to return for all requests |
| `limit` | `number` | - | Default number of records per page (max: 100) |

## API Reference

### Artworks

#### `client.artworks.list(options?)`

Retrieve a paginated list of artworks.

```javascript
const response = await client.artworks.list({
  page: 1,
  limit: 20,
  fields: ['id', 'title', 'artist_display', 'date_display', 'image_id'],
  ids: [129884, 27992, 28560],  // Fetch specific artworks by ID
  include: ['artist_pivots'],   // Include related data
});
```

**Options:**

| Option | Type | Description |
|--------|------|-------------|
| `page` | `number` | Page number (1-based, default: 1) |
| `limit` | `number` | Records per page (max: 100, default: 12) |
| `fields` | `string \| string[]` | Fields to return |
| `ids` | `string \| number[]` | Specific artwork IDs to retrieve |
| `include` | `string \| string[]` | Subresources to embed: `artist_pivots`, `dates`, `place_pivots`, `sites` |

**Response:**

```javascript
{
  pagination: {
    total: 130025,
    limit: 20,
    offset: 0,
    total_pages: 6502,
    current_page: 1,
    next_url: "https://api.artic.edu/api/v1/artworks?page=2&limit=20"
  },
  data: [
    { id: 129884, title: "Starry Night and the Astronauts", ... },
    // ...
  ],
  info: { license_text: "...", version: "1.13" },
  config: { iiif_url: "https://www.artic.edu/iiif/2", website_url: "https://www.artic.edu" }
}
```

#### `client.artworks.get(id, options?)`

Retrieve a single artwork by ID.

```javascript
const response = await client.artworks.get(129884, {
  fields: ['id', 'title', 'artist_display', 'description', 'image_id'],
  include: ['artist_pivots', 'dates'],
});

console.log(response.data.title);
```

**Options:**

| Option | Type | Description |
|--------|------|-------------|
| `fields` | `string \| string[]` | Fields to return |
| `include` | `string \| string[]` | Subresources to embed |

#### `client.artworks.search(options?)`

Search artworks using full-text search or Elasticsearch Query DSL.

```javascript
// Simple text search
const results = await client.artworks.search({
  q: 'impressionism landscape',
  size: 10,
  fields: ['id', 'title', 'artist_display'],
});

// Advanced search with Elasticsearch Query DSL
const results = await client.artworks.search({
  query: {
    bool: {
      must: [
        { match: { artist_title: 'monet' } },
        { term: { is_public_domain: true } },
      ],
    },
  },
  size: 20,
  sort: 'date_start',
});
```

**Options:**

| Option | Type | Description |
|--------|------|-------------|
| `q` | `string` | Full-text search query |
| `query` | `object` | [Elasticsearch Query DSL](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html) |
| `sort` | `string` | Sort field |
| `from` | `number` | Offset for pagination |
| `size` | `number` | Number of results to return |
| `fields` | `string \| string[]` | Fields to return |
| `facets` | `string \| string[]` | Aggregation facets |

### Raw Requests

For endpoints not yet wrapped, use the raw request function:

```javascript
const response = await client.request('/artists', {
  params: { limit: 5, fields: ['id', 'title'] },
});
```

## Working with Images

The API provides IIIF image identifiers. Construct image URLs using the `config.iiif_url` from any response:

```javascript
const response = await client.artworks.get(27992, {
  fields: ['id', 'title', 'image_id'],
});

const { data, config } = response;

// Construct image URL (see IIIF Image API for size/format options)
const imageUrl = `${config.iiif_url}/${data.image_id}/full/843,/0/default.jpg`;
```

## Error Handling

The client throws `ArticError` for API errors:

```javascript
const { createClient, ArticError } = require('aicjs');

const client = createClient();

try {
  const artwork = await client.artworks.get(999999999);
} catch (error) {
  if (error instanceof ArticError) {
    console.error('API Error:', error.message);
    console.error('Status:', error.status);    // HTTP status code
    console.error('Body:', error.body);        // Raw response body
  } else {
    throw error;
  }
}
```

## Rate Limiting

The API allows 60 requests per minute for anonymous users. The client does not automatically handle rate limiting. For bulk operations, implement appropriate delays:

```javascript
async function fetchAllArtworks(ids) {
  const results = [];
  for (const id of ids) {
    results.push(await client.artworks.get(id));
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1 request/second
  }
  return results;
}
```

For higher rate limits, contact `engineering@artic.edu`.

## Common Fields

Frequently used artwork fields:

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Unique identifier |
| `title` | `string` | Artwork title |
| `artist_display` | `string` | Artist name and dates |
| `date_display` | `string` | Display date (e.g., "1889") |
| `medium_display` | `string` | Materials used |
| `dimensions` | `string` | Physical dimensions |
| `image_id` | `string` | IIIF image identifier |
| `is_public_domain` | `boolean` | Public domain status |
| `description` | `string` | Artwork description (CC-BY licensed) |
| `artist_id` | `number` | Related artist ID |
| `artist_title` | `string` | Artist name |
| `department_title` | `string` | Museum department |
| `classification_title` | `string` | Artwork classification |

For a complete list, see the [API documentation](https://api.artic.edu/docs/#fields).

## License

MIT
