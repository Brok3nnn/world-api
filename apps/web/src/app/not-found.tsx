import { CompassIcon, ServerIcon } from "lucide-react";
import Link from "next/link";
import { PrototypeNotice } from "@/components/layout/prototype-notice";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PrototypeNotice />
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center">
        <span className="font-semibold text-7xl text-ink-200 tabular-nums">404</span>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl text-ink-950">This page does not exist.</h1>
          <p className="text-muted-foreground">
            Explore the sample catalog, or see the endpoints the gateway serves.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/marketplace" />}>
            <CompassIcon aria-hidden data-icon="inline-start" />
            Explore samples
          </Button>
          <Button variant="brand" nativeButton={false} render={<Link href="/docs#live" />}>
            <ServerIcon aria-hidden data-icon="inline-start" />
            Live endpoints
          </Button>
        </div>
      </main>
    </div>
  );
}
