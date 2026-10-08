import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

export default function LandingPage() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-[calc(100vh-3.5rem)]">
            {/* Hero */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
                <div className="max-w-3xl space-y-6">
                    <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
                        Free forever · No credit card
                    </p>
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
                        Learn Python and Ruby
                        <br />
                        <span className="text-muted-foreground">in your browser.</span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl">
                        CodeSikhe teaches programming by having you write and run real code.
                        Roadmaps, practice problems, timed skill tests, and certificates — all free.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        {isAuthenticated ? (
                            <Link to="/dashboard" className={buttonVariants({ size: 'lg' })}>
                                Go to dashboard
                            </Link>
                        ) : (
                            <>
                                <Link to="/register" className={buttonVariants({ size: 'lg' })}>
                                    Start learning — it&apos;s free
                                </Link>
                                <Link
                                    to="/roadmaps"
                                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                                >
                                    Browse roadmaps
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Three-column value props */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
                <div className="grid gap-6 md:grid-cols-3">
                    <Feature
                        title="Runs in your browser"
                        body="No installs. Your Python and Ruby code executes locally using Pyodide and ruby.wasm. Nothing leaves your machine to run."
                    />
                    <Feature
                        title="Structured roadmaps"
                        body="Follow a curated path from beginner to job-ready. Each level builds on the last, with practice after every concept."
                    />
                    <Feature
                        title="Proof of skill"
                        body="Pass timed skill tests and earn completion certificates with a public verify page you can share with employers."
                    />
                </div>
            </section>

            {/* Languages */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24">
                <div className="rounded-lg border border-border p-8">
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Two languages. One place.
                    </h2>
                    <p className="text-muted-foreground mt-2 max-w-2xl">
                        Python and Ruby are both friendly for beginners and in demand for real work.
                        You can switch languages on every problem with one click.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2 text-sm">
                        <span className="px-3 py-1 rounded-full border border-border">
                            Python 3
                        </span>
                        <span className="px-3 py-1 rounded-full border border-border">
                            Ruby 3.3
                        </span>
                        <span className="px-3 py-1 rounded-full border border-border">
                            No servers
                        </span>
                        <span className="px-3 py-1 rounded-full border border-border">
                            No signup wall
                        </span>
                    </div>
                </div>
            </section>
        </div>
    );
}

function Feature({ title, body }: { title: string; body: string }) {
    return (
        <div className="rounded-lg border border-border p-6 space-y-2">
            <h3 className="font-semibold tracking-tight">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
        </div>
    );
}
