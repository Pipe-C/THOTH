// ─────────────────────────────────────────────────────────────
// lib/routes/apiRoutes.ts — API v1 route registry
// ─────────────────────────────────────────────────────────────
// Single source of truth for the endpoint map. Vercel routes by
// file (see apps/backend/vercel.json), but this registry documents
// and validates the route ↔ method ↔ controller mapping.
// ─────────────────────────────────────────────────────────────

export type HttpMethod = 'GET' | 'POST';

export interface ApiRouteDefinition {
  /** Public route path. */
  path: string;
  /** Allowed HTTP method. */
  method: HttpMethod;
  /** Serverless entry file. */
  entry: string;
  /** Associated controller. */
  controller: string;
  /** Short endpoint description. */
  description: string;
}

export const API_ROUTES: ApiRouteDefinition[] = [
  {
    path: '/api/v1/health',
    method: 'GET',
    entry: 'api/v1/health.ts',
    controller: 'controllers/healthController.ts',
    description: 'External service status (Supabase, Groq).',
  },
  {
    path: '/api/v1/vector-search',
    method: 'POST',
    entry: 'api/v1/vector-search.ts',
    controller: 'controllers/vectorSearchController.ts',
    description: 'Semantic search over the institutional collection.',
  },
  {
    path: '/api/v1/generate',
    method: 'POST',
    entry: 'api/v1/generate.ts',
    controller: 'controllers/generateController.ts',
    description: 'Hybrid RAG orchestrator + generation with anti-cliché filter.',
  },
];

/** Finds a route definition by its path. */
export function findRoute(path: string): ApiRouteDefinition | undefined {
  return API_ROUTES.find((route) => route.path === path);
}
