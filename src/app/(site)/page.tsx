import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { showDevRoutes } from "@/lib/site";

/** Temporary holding page. The real Home is built in Phase 4. */
export default function HomePage() {
  return (
    <PageTransition>
      <main
        className="flex flex-1 items-center bg-pine py-24 text-white"
        data-tone="pine"
      >
        <Container className="flex flex-col gap-6">
          <p className="font-display text-eyebrow font-bold text-amber uppercase">
            Bread of Hope
          </p>
          <h1 className="max-w-3xl text-display font-extrabold text-white">
            Feeding the body, soul, and spirit.
          </h1>
          <p className="max-w-xl text-lead text-white/80">
            The new website is being built. Phase 0: foundations.
          </p>
          {showDevRoutes && (
            <div>
              <Button href="/dev/components" variant="light" arrow>
                View component library
              </Button>
            </div>
          )}
        </Container>
      </main>
    </PageTransition>
  );
}
