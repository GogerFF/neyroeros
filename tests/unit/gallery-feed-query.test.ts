import { beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ db: { artwork: { findMany } } }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { getGalleryFeed } from "@/lib/gallery-feed";

describe("gallery feed query", () => {
  beforeEach(() => findMany.mockReset());

  it("selects only ranking fields before hydrating ranked cards in order", async () => {
    const now = new Date();
    const candidate = (id: string, likes: number) => ({
      id, publishedAt: now, viewCount: 0, likes: [], views: [],
      author: { createdAt: now, _count: { artworks: 1 } }, _count: { likes },
    });
    findMany.mockResolvedValueOnce([candidate("a", 1), candidate("b", 2)])
      .mockResolvedValueOnce([{ id: "a", asset: {} }, { id: "b", asset: {} }]);

    expect(await getGalleryFeed("top")).toEqual([{ id: "b", asset: {} }, { id: "a", asset: {} }]);
    const ranking = findMany.mock.calls[0][0];
    expect(Object.keys(ranking.select).sort()).toEqual(["_count", "author", "id", "likes", "publishedAt", "viewCount", "views"]);
    expect(ranking.take).toBe(240);
    expect(findMany.mock.calls[1][0]).toMatchObject({
      where: { status: "PUBLISHED", deletedAt: null, id: { in: ["b", "a"] } },
      include: { asset: true, category: true },
    });
  });

  it("skips card hydration when no candidates are ranked", async () => {
    findMany.mockResolvedValueOnce([]);
    expect(await getGalleryFeed("top")).toEqual([]);
    expect(findMany).toHaveBeenCalledTimes(1);
  });
});
