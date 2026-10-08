export default function PrivacyPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <article className="prose prose-invert max-w-none space-y-6 text-sm leading-relaxed">
                <header className="space-y-2 not-prose">
                    <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
                    <p className="text-muted-foreground text-sm">Last updated: 8 October 2026</p>
                </header>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">What we collect</h2>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>
                            <strong className="text-foreground">Account info.</strong> Your email,
                            display name, and profile photo, provided by Firebase Authentication
                            when you sign in.
                        </li>
                        <li>
                            <strong className="text-foreground">Your code.</strong> Every solution
                            you submit is stored so you can review it later. We do not publish it.
                        </li>
                        <li>
                            <strong className="text-foreground">Progress.</strong> Which items
                            you&apos;ve completed, XP earned, streaks, bookmarks, and certificates.
                        </li>
                        <li>
                            <strong className="text-foreground">AI usage counts.</strong> How many
                            AI requests you make per day. We do not store the messages you send to
                            the AI.
                        </li>
                    </ul>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">What we don&apos;t do</h2>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>We do not sell your data.</li>
                        <li>We do not run advertising.</li>
                        <li>We do not use third-party analytics beyond crash reporting.</li>
                        <li>
                            We do not run your code on our servers. Python and Ruby execution
                            happens entirely in your browser.
                        </li>
                    </ul>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">Where your data lives</h2>
                    <p>
                        Account authentication is handled by Google Firebase. Application data is
                        stored in a managed PostgreSQL database. Crash reports go to Sentry if
                        enabled. All three are established providers with their own privacy
                        policies.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">Your rights</h2>
                    <p>
                        You can edit your display name from your profile page. You can permanently
                        delete your account and all associated personal data from the same page.
                        Deletion is immediate and irreversible. Certificates you earned will stop
                        verifying.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">Contact</h2>
                    <p>
                        Questions? Use the feedback form inside the app, or write to the email
                        address listed on your profile.
                    </p>
                </section>
            </article>
        </div>
    );
}
