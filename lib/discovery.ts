/** Public visibility shared by discovery queries; never include soft-deleted works. */
export const discoveryPublished = { status: "PUBLISHED" as const, deletedAt: null };
