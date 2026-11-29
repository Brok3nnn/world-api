import "server-only";

import { CATALOG_ENDPOINTS } from "@repo/db/seed/catalog/catalog-endpoints";
import { siteConfig } from "@/config/site";

/** An endpoint the gateway of this repository serves, with the command that calls it locally. */
export interface LiveEndpoint {
  /** The path on the gateway, such as `/@core/topeka-weather`. */
  path: string;
  title: string;
  summary: string;
  curl: string;
}

/**
 * The endpoints that exist, read from the catalog seed the local gateway starts with. They are
 * definitions, not values: no page calls the gateway.
 */
export async function listLiveEndpoints(): Promise<LiveEndpoint[]> {
  return CATALOG_ENDPOINTS.map(({ definition: { owner, slug, title, summary } }) => {
    const path = `/@${owner}/${slug}`;
    return { path, title, summary, curl: `curl -s ${siteConfig.localGatewayUrl}${path}` };
  });
}
