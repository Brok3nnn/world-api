import { CodeBlock } from "@/components/shared/code-block";
import { ContentSection } from "@/components/shared/content-section";
import type { LiveEndpoint } from "../data/queries";

interface LiveEndpointsProps {
  endpoints: readonly LiveEndpoint[];
}

/**
 * The endpoints that exist, apart from the sample catalog: what the gateway of this repository
 * serves, each with the command that calls it. The page lists them and calls nothing.
 */
export function LiveEndpoints({ endpoints }: LiveEndpointsProps) {
  return (
    <ContentSection
      id="live"
      title="Live in the gateway"
      description={
        <>
          These {endpoints.length} endpoints are real. The gateway in this repository serves them
          from live public sources once you start it with <code>pnpm dev:gateway</code>. This page
          only lists them: paste a command into a terminal. Add <code>?shape=number</code>,{" "}
          <code>text</code> or <code>csv</code> for the other shapes an endpoint supports.
          Everything under <code>@sample</code> in this prototype is fictional.
        </>
      }
    >
      <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {endpoints.map((endpoint) => (
          <li
            key={endpoint.path}
            className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border"
          >
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold text-ink-950">{endpoint.title}</h3>
              <p className="text-muted-foreground text-sm">{endpoint.summary}</p>
            </div>
            <CodeBlock
              title={`GET ${endpoint.path}`}
              code={endpoint.curl}
              copyLabel={`Copy the command for ${endpoint.title}`}
              wrap
              className="mt-auto"
            />
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
