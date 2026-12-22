import { unstable_cache } from "next/cache";
import slotStatClient from "./instance";
import { GAME_PAGE_TTL_S } from "./pageLifetime";

const NOT_LISTED = "GAME_NOT_LISTED";

async function load(gameId: string): Promise<GameData> {
  const res = await slotStatClient().request({
    url: `/api/Game/aggregated/single/${gameId}`,
    method: "GET",
  });
  // The backend answers 204 for a game it does not have in memory. Thrown, not
  // returned, so that it is never stored: see getSingleGame below.
  if (res.status === 204) throw new Error(NOT_LISTED);
  if (res.status != 200 || !res.data) {
    throw new Error("Can't successfully fetch data");
  }
  return res.data;
}

// Shared across server instances (see lib/catalogue.ts): a stale copy keeps
// being served when the backend refuses the refresh.
const loadShared = unstable_cache(load, ["single-game-v1"], { revalidate: GAME_PAGE_TTL_S });

// Resolves to null when the backend does not list the game. That usually means
// the game was removed, but also happens for every game right after a backend
// restart, so callers must confirm it before answering 404. Throws when the
// backend cannot be reached.
export default async function getSingleGame(gameId: string): Promise<GameData | null> {
  try {
    return await loadShared(gameId);
  } catch (error: any) {
    if (error?.message === NOT_LISTED) return null;
    throw new Error("Can't successfully fetch data");
  }
}
