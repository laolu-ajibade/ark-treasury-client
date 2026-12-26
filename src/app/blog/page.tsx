import { HeroActions } from "@/components/landing/hero-actions";
import { ArkLogo } from "@/components/shared/ark-logo";
import { ROUTES } from "@/constants";
import { BLOG_POSTS } from "@/constants/blog";
import { ArrowRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Why verified treasury ledgers matter, how to use Ark Treasury, and how to export bank alert emails from Gmail and Outlook.",
};

export default function BlogPage() {
  const [featuredPost, ...gridPosts] = BLOG_POSTS;

  return (
    <div className="min-h-dvh flex flex-col bg-background text-on-background">
      {/* Header */}
      <div className="bg-hero-slate text-on-primary">
        <header className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
          <Link href={ROUTES.LANDING}>
            <ArkLogo variant="inverse" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            <Link href={`${ROUTES.LANDING}#features`} className="hover:opacity-80">
              Ledger
            </Link>
            <Link href={`${ROUTES.LANDING}#quarantine`} className="hover:opacity-80">
              Quarantine
            </Link>
            <Link href={`${ROUTES.LANDING}#intelligence`} className="hover:opacity-80">
              Intelligence
            </Link>
            <Link href={ROUTES.BLOG} className="font-semibold">
              Blog
            </Link>
          </nav>

          <HeroActions />
        </header>
      </div>

      {/* Editorial Feed */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-on-surface tracking-tight">
            Treasury Journal &amp; Guides
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Select any article below to read the full guide.
          </p>
        </div>

        {/* Featured Lead Story: Image + Title + Short Description */}
        {featuredPost ? (
          <Link
            href={`${ROUTES.BLOG}/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center pb-10 border-b border-outline-variant"
          >
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full rounded-xl border border-outline-variant bg-surface-container-low overflow-hidden">
                {featuredPost.imageUrl ? (
                  <Image
                    src={featuredPost.imageUrl}
                    alt={featuredPost.title}
                    fill
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                ) : null}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-semibold text-primary">{featuredPost.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {featuredPost.readTime}
                </span>
              </div>

              <h2 className="text-2xl font-semibold text-on-surface leading-snug group-hover:text-primary transition-colors">
                {featuredPost.title}
              </h2>

              <p className="text-sm text-on-surface-variant leading-relaxed">
                {featuredPost.summary}
              </p>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary pt-1">
                <span>Read article</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ) : null}

        {/* 3-Column Article Grid: Image + Title Only */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {gridPosts.map((post) => (
            <Link
              key={post.slug}
              href={`${ROUTES.BLOG}/${post.slug}`}
              className="group flex flex-col space-y-3"
            >
              <div className="relative aspect-[16/10] w-full rounded-xl border border-outline-variant bg-surface-container-low overflow-hidden">
                {post.imageUrl ? (
                  <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    sizes="(min-width: 768px) 460px, 100vw"
                    className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                ) : null}
              </div>

              <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-semibold text-primary">{post.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-on-surface leading-snug group-hover:text-primary transition-colors">
                {post.title}
              </h2>
            </Link>
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-on-background text-inverse-on-surface py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-base font-bold">Ark Treasury</p>
            <p className="text-xs text-outline max-w-md">
              Ark Capital Stage Two Assessment Platform for transaction ingestion, liquidity risk
              monitoring, and grounded financial intelligence (NGN · WAT).
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href={ROUTES.BLOG} className="hover:opacity-80 transition-opacity">
              Blog
            </Link>
            <Link href={ROUTES.LOGIN} className="hover:opacity-80 transition-opacity">
              Login
            </Link>
            <Link href={ROUTES.SIGNUP} className="hover:opacity-80 transition-opacity">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
