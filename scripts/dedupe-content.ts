import "dotenv/config";
import mongoose from "mongoose";
import { EbookModel } from "../src/models/Ebook";
import { CommunityPostModel } from "../src/models/CommunityPost";

async function dedupe() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set.");
    process.exit(1);
  }

  await mongoose.connect(uri);

  // 1. Deduplicate Ebooks (prefer records with filePublicId, then newest createdAt)
  const ebooks = await EbookModel.find().sort({ createdAt: -1 }).lean();
  const seenEbooks = new Map<string, string>();
  const ebookIdsToDelete: string[] = [];

  for (const eb of ebooks) {
    const key = (eb.slug || eb.titleEn || eb.titleHi || eb.pdfUrl || String(eb._id))
      .toLowerCase()
      .trim();
    if (!seenEbooks.has(key)) {
      seenEbooks.set(key, String(eb._id));
    } else {
      ebookIdsToDelete.push(String(eb._id));
    }
  }

  if (ebookIdsToDelete.length > 0) {
    await EbookModel.deleteMany({ _id: { $in: ebookIdsToDelete } });
  }

  // 2. Deduplicate CommunityPosts (keep newest per category + caption)
  const posts = await CommunityPostModel.find().sort({ createdAt: -1 }).lean();
  const seenPosts = new Set<string>();
  const postIdsToDelete: string[] = [];

  for (const p of posts) {
    const cat = String(p.category) === "Inspiretion" ? "Inspiration" : String(p.category);
    const key = `${cat}::${(p.captionEn || p.captionHi || String(p._id))
      .toLowerCase()
      .trim()}`;
    if (!seenPosts.has(key)) {
      seenPosts.add(key);
    } else {
      postIdsToDelete.push(String(p._id));
    }
  }

  if (postIdsToDelete.length > 0) {
    await CommunityPostModel.deleteMany({ _id: { $in: postIdsToDelete } });
  }

  console.log(
    JSON.stringify(
      {
        ebooksTotal: ebooks.length,
        ebooksDeleted: ebookIdsToDelete.length,
        postsTotal: posts.length,
        postsDeleted: postIdsToDelete.length,
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
}

dedupe().catch((err) => {
  console.error("Deduplication failed:", err);
  process.exit(1);
});
