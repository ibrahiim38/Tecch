import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TechRootLogo } from "@/components/TechRootLogo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "TechRoot Privacy Policy and data protection practices.",
};

export default function PrivacyPolicyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          TechRoot &mdash; Start from the Root. Grow with Technology.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you register for a free TechRoot student account, we collect
              your first name, last name, email address, and encrypted
              authentication credentials. As you learn, we also store your
              course progress, module completion status, quiz attempts,
              bookmarks, and theme preferences.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              2. TechRoot AI Assistant &amp; Support Logs
            </h2>
            <p className="mt-2">
              Questions and conversations submitted to the TechRoot AI Assistant
              and Support Form are recorded and may be reviewed by authorized
              TechRoot administrators for platform support, safety, and quality
              improvement. Private student information is never exposed to other
              students.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              3. How We Protect Your Data
            </h2>
            <p className="mt-2">
              TechRoot uses industry-standard authentication, encrypted
              connections, and database Row Level Security so students can only
              access their own private account information and learning
              records. We do not sell student data or charge for courses.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-techroot-navy">
              4. Account Deletion &amp; Data Controls
            </h2>
            <p className="mt-2">
              Students can update the profile settings available in their
              dashboard. To request account deletion or help with personal data,
              submit a Support Request through Help &amp; Support so an authorised
              administrator can review the request.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
