import Link from "next/link"
import type { PostMoneyLink } from "@/site/data/blog"

export default function PostCta({ city, links }: { city: string; links: PostMoneyLink[] }) {
  if (links.length === 0) return null
  return (
    <aside className="mb-[2rem] rounded-[4px] border border-[#86C6B0] bg-[#EEF7F4] p-[2rem]">
      <p className="mb-[1.2rem] text-[1.8rem] leading-[1.5] font-semibold text-[#333]">
        Ready to book house cleaning in {city}?
      </p>
      <ul className="list-disc space-y-[0.6rem] pl-[2rem] text-[1.7rem] leading-[1.5]">
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-rust underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
