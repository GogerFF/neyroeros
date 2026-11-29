import { describe, expect, it } from "vitest";
import { discoveryPublished } from "@/lib/discovery";
import { serializeJsonLd } from "@/lib/seo";

describe("Discovery filter", () => {
  it("uses only published, non-deleted artworks", () => {
    expect(discoveryPublished).toEqual({ status: "PUBLISHED", deletedAt: null });
  });
});

describe("JSON-LD serialization", () => {
  it("escapes hostile stored names", () => {
    const schema = { name: "</script><script>alert('x')</script>&" };
    const json = serializeJsonLd(schema);
    expect(json).not.toContain("</script>");
    expect(JSON.parse(json)).toEqual(schema);
  });
});
