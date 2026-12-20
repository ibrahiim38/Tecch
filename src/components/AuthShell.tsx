import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TechRootLogo } from "./TechRootLogo";
import { SiteFooter } from "./SiteFooter";

interface AuthShellProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, badge, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-techroot-pale-blue/35 via-white to-white">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" aria-label="TechRoot Home">
            <TechRootLogo size="sm" showText={true} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-techroot-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Welcome
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-6">
            {badge && (
              <span className="mb-3 inline-block rounded-full bg-techroot-pale-blue px-3 py-1 text-xs font-semibold text-techroot-navy">
                {badge}
              </span>
            )}
            <h1 className="font-display text-2xl font-bold text-techroot-navy">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
