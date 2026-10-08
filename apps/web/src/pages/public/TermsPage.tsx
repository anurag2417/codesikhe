export default function TermsPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <article className="prose prose-invert max-w-none space-y-6 text-sm leading-relaxed">
                <header className="space-y-2 not-prose">
                    <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
                    <p className="text-muted-foreground text-sm">Last updated: 8 October 2026</p>
                </header>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">1. Acceptance</h2>
                    <p>
                        By using CodeSikhe you agree to these terms. If you do not agree, please do
                        not use the service.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">2. Accounts</h2>
                    <p>
                        You need an account to submit solutions, take skill tests, and earn
                        certificates. You are responsible for keeping your password safe and for
                        everything that happens under your account.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">3. Code you write</h2>
                    <p>
                        When you submit code for grading, we store it so you can review your own
                        submission history. We do not publish your code. We do not claim ownership
                        of it. You keep the copyright to everything you write.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">4. Acceptable use</h2>
                    <p>You agree not to:</p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Attempt to bypass hidden test cases or manipulate verdicts.</li>
                        <li>Share your account with others.</li>
                        <li>Use the service to harass others or break the law.</li>
                        <li>Attempt to disrupt the service or overload our servers.</li>
                    </ul>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">5. Certificates</h2>
                    <p>
                        Certificates mark course completion. They are not accredited credentials and
                        are not proctored. Anyone can verify a certificate using its public verify
                        code.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">6. Availability</h2>
                    <p>
                        The service is provided as-is. We do not guarantee uptime. We may change or
                        discontinue features at any time.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">7. Termination</h2>
                    <p>
                        You can delete your account at any time from your profile page. Deleting
                        your account removes your personal data and unverifies any certificates you
                        earned.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold tracking-tight">8. Changes</h2>
                    <p>
                        We may update these terms. Continued use after changes means you accept the
                        new terms.
                    </p>
                </section>
            </article>
        </div>
    );
}
