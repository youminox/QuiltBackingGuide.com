import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InformationalTemplate from "@/components/InformationalTemplate";
import TransactionalTemplate from "@/components/TransactionalTemplate";
import {
  getAllArticleIndex,
  getArticleBySlug,
  getRelatedArticles,
} from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticleIndex().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const canonical = `${SITE_URL}/${article.slug}`;
  const titleText = article.metaTitle || article.title;

  return {
    title: { absolute: titleText },
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      title: titleText,
      description: article.metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(article.image
        ? {
            images: [
              {
                url: `${SITE_URL}${article.image}`,
                width: article.imageWidth || 800,
                height: article.imageHeight || 533,
                alt: article.imageAlt || article.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: article.image ? "summary_large_image" : "summary",
      title: titleText,
      description: article.metaDescription,
      ...(article.image ? { images: [`${SITE_URL}${article.image}`] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = getRelatedArticles(
    article.relatedClusterSlugs,
    article.slug,
    article.cluster
  );

  if (article.type === "transactional") {
    return <TransactionalTemplate article={article} related={related} />;
  }

  return <InformationalTemplate article={article} related={related} />;
}
