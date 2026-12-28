import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { cityHref, cityKeyOf } from "@/server/content/interpolate";
import { BLOG_PAGE_SIZE, blogCanonicalPath, blogMeta, blogPageCount, blogPageNumber } from "@/site/data/blog";
import { siteData } from "@/site/data/site";
import { listPosts } from "@/server/blog/store";
import { postCards } from "@/server/blog/cards";
import BlogCardGrid from "@/site/components/blog/BlogCardGrid";
import Pagination from "@/site/components/blog/Pagination";
import { cityGuide } from "@/site/data/cleaning-tips";
import Link from "next/link";
import { isMinneapolis } from "@/site/data/clone-city";

type BlogSearchParams = Promise<{ page?: string | string[] }>;

async function blogListing(params: CityParams, searchParams: BlogSearchParams) {
  const c = await cityFromParams(params);
  // the store is optional here: a database outage must not take the blog page down
  const posts = await listPosts(cityKeyOf(c)).catch(() => []);
  const pages = blogPageCount(posts.length);
  const page = blogPageNumber((await searchParams).page, pages);
  return { c, posts, pages, page };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: CityParams;
  searchParams: BlogSearchParams;
}): Promise<Metadata> {
  const { c, page } = await blogListing(params, searchParams);
  return pageMetadata(c, blogCanonicalPath(page), blogMeta(c));
}

// post-32.css: heading band ca03b5d (eyebrow 6a04ca1, h2 aa875ed), posts section aff2ced
export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ city: string }>;
  searchParams: BlogSearchParams;
}) {
  const { c, posts, pages, page } = await blogListing(params, searchParams);
  const cards = postCards(posts.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE), c);
  const base = cityHref(c, "/blog");
  const guide = cityGuide(c);
  const meta = blogMeta(c);
  const { innerSite } = siteData(c);
  return (
    <>
      <Breadcrumbs city={c} trail={breadcrumbs(c, { kind: "page", label: "Blog", path: "/blog" })} />
      <section className="bg-[#EEF7F4] pt-[2rem] pb-[1rem] md:pt-[3rem] md:pb-[2rem] lg:pt-[8.6rem] lg:pb-[3.8rem]">
        <div className="ec">
          {/* 6a04ca1: margin 5rem 0 -0.5rem — nets to a 1.5rem gap to the h2 */}
          <h3 className="text-rust mt-[5rem] mb-[1.5rem] text-[1.6rem] leading-[1.2em] font-semibold uppercase">
            BLOGS
          </h3>
          <h1 className="text-herogreen text-[2.5rem] leading-[1.2em] font-semibold md:text-[2.8rem] lg:text-[3.6rem]">
            {meta.h1}
          </h1>
        </div>
      </section>
      <section className="mt-0 mb-0 bg-white pt-[1rem] pb-[1rem] md:mt-[95px] md:mb-[95px] md:pt-0 md:pb-[3rem] lg:pb-[8.6rem]">
        <div className="ec">
          {page === 1 && (
            <p className="mb-[3rem] text-center text-[1.8rem] leading-[1.5] text-[#333]">
              {guide && (
                <>
                  Local guide:{" "}
                  <Link href={cityHref(c, guide.path)} className="text-rust underline">
                    {guide.h1}
                  </Link>
                  .{" "}
                </>
              )}
              Compare{" "}
              <Link href={cityHref(c, "/cleaning-services")} className="text-rust underline">
                house cleaning services
              </Link>{" "}
              or{" "}
              <Link href={innerSite.bookUrl} className="text-rust underline">
                book a visit
              </Link>
              .
              {!isMinneapolis(c) && (
                <>
                  {" "}
                  Learn{" "}
                  <Link href={cityHref(c, "/about")} className="text-rust underline">
                    about Ivy Cleans in {c.city}
                  </Link>
                  , see the{" "}
                  <Link href={cityHref(c, "/areas-we-serve")} className="text-rust underline">
                    {c.city} neighborhoods we serve
                  </Link>
                  , or read the{" "}
                  <Link href={cityHref(c, "/faq")} className="text-rust underline">
                    {c.city} house cleaning FAQ
                  </Link>
                  .
                </>
              )}
            </p>
          )}
          {cards.length > 0 ? (
            <BlogCardGrid cards={cards} />
          ) : (
            <p className="text-center text-[1.8rem] leading-[1.5] text-[#777]">No posts yet. Check back soon.</p>
          )}
          <Pagination page={page} pages={pages} hrefFor={(n) => (n === 1 ? base : `${base}?page=${n}`)} />
        </div>
      </section>
    </>
  );
}
