import { unstable_cache } from "next/cache";

// IMPORTANT, Next 14: a page's real revalidate window is the SHORTEST of its
// own `export const revalidate` and the `revalidate` of every unstable_cache
// entry it reads. A 60 s entry used on a page declaring 24 h makes that page
// regenerate every 60 s. Data read by game pages must therefore use
// GAME_PAGE_TTL_S, and data read by listing pages LISTING_TTL_S.
//
// Next needs a literal in `export const revalidate`, so keep these in step with
// app/[locale]/[gameId]/page.tsx (86400) and the listing pages (3600).
export const GAME_PAGE_TTL_S = 86_400;
export const LISTING_TTL_S = 3_600;

const INCOMPLETE_PAGE_TTL_S = 300;

const shortLived = unstable_cache(async () => true, ["incomplete-page-v1"], {
  revalidate: INCOMPLETE_PAGE_TTL_S,
});

// Call while rendering a page that is missing data because the backend failed.
// Uses the rule above on purpose: the incomplete page expires after a few
// minutes instead of being cached for the page's full window.
export async function expirePageSoon(): Promise<void> {
  await shortLived();
}
