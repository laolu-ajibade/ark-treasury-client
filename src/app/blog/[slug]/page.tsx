import { HeroActions } from "@/components/landing/hero-actions";
import { ArkLogo } from "@/components/shared/ark-logo";
import { ROUTES } from "@/constants";
import { BLOG_POSTS } from "@/constants/blog";
import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams(): Array<{ slug: string }> {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  return {
    title: post.title,
    description: post.summary,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  if (!post) {
    notFound();
  }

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

      {/* Article Reader */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <Link
          href={ROUTES.BLOG}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all posts</span>
        </Link>

        <article className="space-y-6">
          <header className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-on-surface-variant">
              <span className="font-semibold text-primary">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-semibold text-on-surface leading-tight tracking-tight">
              {post.title}
            </h1>

            <p className="text-base text-on-surface-variant leading-relaxed">{post.summary}</p>
          </header>

          {post.imageUrl ? (
            <div className="relative aspect-[16/10] w-full rounded-xl border border-outline-variant bg-surface-container-low overflow-hidden">
              <Image
                src={post.imageUrl}
                alt={post.title}
                fill
                priority
                sizes="(min-width: 768px) 720px, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="space-y-5 pt-2 text-[15px] text-on-surface leading-7">
            {post.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </article>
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
