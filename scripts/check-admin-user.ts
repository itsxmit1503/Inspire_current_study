import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../src/models/User";

function clean(v: string | undefined): string {
  return (v || "").trim().replace(/^["']|["']$/g, "").trim();
}

async function main() {
  const uri = clean(process.env.MONGODB_URI);
  const seedEmail = clean(process.env.ADMIN_SEED_EMAIL).toLowerCase();
  const seedPassword = clean(process.env.ADMIN_SEED_PASSWORD);

  if (!uri || !seedEmail || !seedPassword) {
    console.log(
      JSON.stringify({
        ok: false,
        reason: "Missing MONGODB_URI, ADMIN_SEED_EMAIL, or ADMIN_SEED_PASSWORD in env",
      })
    );
    process.exit(1);
  }

  await mongoose.connect(uri);

  const shouldSync = process.argv.includes("--sync");
  const admins = await UserModel.find({ role: "admin" })
    .select("email role isVerified isTotpEnabled tokenVersion +passwordHash")
    .lean();

  const target = await UserModel.findOne({ email: seedEmail }).select(
    "email role isVerified isTotpEnabled tokenVersion +passwordHash"
  );

  let matchesSeed = false;
  if (target?.passwordHash) {
    matchesSeed = await bcrypt.compare(seedPassword, target.passwordHash);
  }

  let action = "inspected_only";
  if (shouldSync) {
    const newHash = await bcrypt.hash(seedPassword, 12);
    if (!target) {
      await UserModel.create({
        name: "ICS Admin",
        email: seedEmail,
        passwordHash: newHash,
        role: "admin",
        isVerified: true,
      });
      action = "created_admin";
    } else {
      target.passwordHash = newHash;
      target.role = "admin";
      target.isVerified = true;
      await target.save();
      action = "updated_admin_password_and_role";
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        action,
        adminCount: admins.length,
        seedTargetFound: Boolean(target),
        seedTargetRole: target?.role ?? null,
        seedTargetVerified: target?.isVerified ?? null,
        seedTargetHasPasswordHash: Boolean(target?.passwordHash),
        passwordMatchesEnvSeed: shouldSync ? true : matchesSeed,
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Admin check failed:", err instanceof Error ? err.message : "unknown");
  process.exit(1);
});
