import { Contours } from "@/components/contours";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { strings } from "@/lib/strings";
import { LoginForm } from "@/modules/login";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") ? next : "/";

  return (
    <main className="relative flex min-h-full flex-1 overflow-hidden">
      <Contours seed={11} lines={13} className="opacity-70" />

      {/* Left: the brand statement. Hidden on small screens, where the form is
          the only thing that matters. */}
      <section className="relative hidden flex-1 flex-col justify-between p-12 lg:flex">
        <div className="flex items-center gap-3.5">
          <span className="brandmark" aria-hidden />
          <span className="font-display text-h3 font-semibold tracking-[0.34em] uppercase">
            {strings.app.name}
          </span>
        </div>

        <div className="max-w-[34ch] space-y-4">
          <h2 className="font-display text-display leading-[1.05] font-semibold text-balance">
            {strings.login.headline}
          </h2>
          <p className="text-muted-fg">{strings.app.tagline}</p>
        </div>
      </section>

      <section className="lg:border-subtle lg:bg-surface/40 relative flex w-full items-center justify-center px-6 py-16 lg:w-[480px] lg:border-l lg:backdrop-blur-sm">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="brandmark" aria-hidden />
            <span className="font-display text-h3 font-semibold tracking-[0.34em] uppercase">
              {strings.app.name}
            </span>
          </div>

          <Card className="bg-surface border-subtle shadow-panel">
            <CardHeader>
              <CardTitle className="font-display text-h2 font-semibold">
                {strings.login.title}
              </CardTitle>
              <CardDescription>{strings.login.subtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm next={target} />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
