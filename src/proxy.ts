import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie, getCookieCache } from "better-auth/cookies";
import { isMappedHost, isOperatorHost, isPreviewHost, loadRouting, resolveRewrite } from "@/server/content/resolve-rewrite";
import { isRetiredLegacyPath } from "@/server/content/legacy-gone";
import { resolveAdminRedirect } from "@/server/content/resolve-admin";
import { isUnder } from "@/server/auth/access";
import { ADMIN_BASE } from "@/server/auth/admin-routes";

// Host -> city rewrite: public URLs stay bare, the app tree lives under /[city]. Internal /<cityKey>/... paths are
// the draft preview and are left alone. Next 16 calls this file `proxy`, not `middleware`. Logic is in resolveRewrite().
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") ?? "";

  // host map from Global Config with the build-time JSON as fallback; read once for both pure functions
  const { domains, cityKeys } = await loadRouting();

  // console paths, on the operator's own hosts only (unmapped, or the brand domain) — on any other city domain /admin
  // falls through and 404s. Cookie and cached role are client-held; see resolve-admin.ts for why that is acceptable.
  const operatorHost = isOperatorHost(host);
  if ((operatorHost || !isMappedHost(host, domains)) && isUnder(pathname, ADMIN_BASE)) {
    const hasSession = !!getSessionCookie(req);
    let cached = null;
    if (hasSession) {
      try {
        cached = await getCookieCache(req);
      } catch {
        // a malformed session_data cookie makes getCookieCache throw; treat it as no cached role rather than 500 /admin/login
        cached = null;
      }
    }
    const target = resolveAdminRedirect(
      pathname,
      hasSession ? { role: cached?.user?.role } : null,
    );
    if (target) return NextResponse.redirect(new URL(target, req.url));
    return;
  }

  // draft previews on the brand domain are for the signed-in operator; the cookie check is UX, the drafts are noindex
  const previewAllowed = operatorHost && !!getSessionCookie(req);
  const target = resolveRewrite(host, pathname, domains, cityKeys, previewAllowed);
  // Public /<slug> is rewritten to /<city>/<slug>; a preview path is already internal.
  // Next 308s /<slug>/ to /<slug> before this runs; the follow-up request 410s here.
  if (isRetiredLegacyPath(target ?? pathname, cityKeys)) {
    const res = new NextResponse("Gone", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
    if (isPreviewHost(host)) res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }
  const url = req.nextUrl.clone();
  if (target !== null) url.pathname = target;
  const res = target === null ? NextResponse.next() : NextResponse.rewrite(url);
  if (isPreviewHost(host)) res.headers.set("X-Robots-Tag", "noindex");
  return res;
}

// keep static assets from paying for the hop; matcher values must be literals
export const config = {
  matcher: ["/((?!api|ingest|_next/static|_next/image|images|icons|.*\\..*).*)"],
};
