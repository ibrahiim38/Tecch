import Link from "next/link";
import { TechRootLogo } from "./TechRootLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <TechRootLogo size="sm" showText={true} />
          <span className="hidden text-xs text-slate-500 sm:inline">
            &bull; Start from the Root. Grow with Technology.
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-slate-600"
        >
          <Link
            href="/privacy-policy"
            className="transition-colors hover:text-techroot-blue"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="transition-colors hover:text-techroot-blue"
          >
            Terms &amp; Conditions
          </Link>
          <span className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} TechRoot. Free Computer Skills
            Education.
          </span>
        </nav>
      </div>
    </footer>
  );
}
