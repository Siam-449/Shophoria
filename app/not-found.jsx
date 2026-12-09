import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Page Not Found - Shophoria',
  description: "Sorry, we couldn’t find the page you’re looking for.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100 px-4 py-20">
      <div className="max-w-md w-full text-center">
        <div className="relative mb-8">
          <div className="text-8xl sm:text-9xl font-extrabold tracking-widest text-neutral-200 dark:text-neutral-800 select-none animate-pulse">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-amber-600 via-rose-600 to-amber-500 bg-clip-text text-transparent">
              Oops!
            </span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
          Page not found
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400 text-sm sm:text-base mb-8 max-w-sm mx-auto">
          Sorry, we couldn’t find the page you’re looking for. It might have been moved or doesn't exist.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold text-sm shadow-md hover:opacity-90 transition-all duration-200"
          >
            Go back home
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white font-semibold text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200"
          >
            Explore products
          </Link>
        </div>
      </div>
    </div>
  );
}
