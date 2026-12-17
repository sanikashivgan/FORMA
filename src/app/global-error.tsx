"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main role="alert" className="container-page flex min-h-dvh flex-col items-center justify-center gap-5 text-center">
          <p className="eyebrow">FORMA · demo store</p>
          <h1 className="text-4xl font-bold sm:text-5xl">Something went wrong.</h1>
          <p className="max-w-md text-muted">The app couldn’t start. Nothing was lost: cart and wishlist live in this browser.</p>
          <button type="button" onClick={reset} className="btn-primary">Reload this page</button>
        </main>
      </body>
    </html>
  );
}
