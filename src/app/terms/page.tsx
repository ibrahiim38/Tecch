import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TechRootLogo } from "@/components/TechRootLogo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "TechRoot Terms and Conditions for students and visitors.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" aria-label="TechRoot Home">
            <TechRootLogo size="sm" showText={true} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-techroot-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Welcome
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-techroot-navy">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          TechRoot &mdash; Start from the Root. Grow with Technology.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              1. Free Educational Access
            </h2>
            <p className="mt-2">
              All courses on TechRoot are completely free for registered
              students. There are no paid subscriptions or hidden fees.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              2. Acceptable Use
            </h2>
            <p className="mt-2">
              Students agree to use TechRoot respectfully for personal learning.
              Attempting to bypass quiz limits, module locks, or access
              administrative areas without authorization is prohibited.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              3. Educational Materials &amp; Embedded Videos
            </h2>
            <p className="mt-2">
              Written lessons and exercises published by TechRoot administrators
              are provided for educational use. Embedded YouTube tutorials
              remain the property of their respective creators and are displayed
              in accordance with YouTube embedding rules.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
