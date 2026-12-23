import { connectToDatabase } from "@/lib/mongodb";
import { TypingPlanModel } from "@/models/TypingPlan";
import { CouponModel } from "@/models/Coupon";
import { TypingResultModel } from "@/models/TypingResult";
import { TypingPassageModel } from "@/models/TypingPassageModel";
import { UserModel } from "@/models/User";
import {
  CouponDTO,
  DEFAULT_COUPON,
  DEFAULT_TYPING_PLANS,
  TYPING_PASSAGES,
  TypingPlanDTO,
} from "@/data/typingData";

export async function ensureTypingSeeded(): Promise<boolean> {
  const conn = await connectToDatabase();
  if (!conn) return false;

  const [planCount, couponCount, passageCount] = await Promise.all([
    TypingPlanModel.countDocuments(),
    CouponModel.countDocuments(),
    TypingPassageModel.countDocuments(),
  ]);

  if (planCount === 0) {
    await TypingPlanModel.insertMany(
      DEFAULT_TYPING_PLANS.map((p) => ({
        title: p.title,
        durationDays: p.durationDays,
        price: p.price,
        originalPrice: p.originalPrice,
        discountBadge: p.discountBadge,
        isActive: p.isActive,
        isPopular: p.isPopular,
        features: p.features,
        sortOrder: p.sortOrder,
      }))
    );
  }

  if (couponCount === 0) {
    await CouponModel.create({
      code: DEFAULT_COUPON.code,
      discountType: "percent",
      discountPercent: DEFAULT_COUPON.discountPercent,
      flatOffInr: 0,
      scope: "all",
      selectedItemIds: [],
      validUntil: new Date(DEFAULT_COUPON.validUntil),
      isActive: DEFAULT_COUPON.isActive,
      requireCouponBeforeCheckout: DEFAULT_COUPON.requireCouponBeforeCheckout,
    });
  }

  if (passageCount === 0) {
    await TypingPassageModel.insertMany(
      TYPING_PASSAGES.map((p) => ({
        category: p.category,
        language: p.language,
        title: p.title,
        targetWpm: p.targetWpm,
        isFreeDemo: p.isFreeDemo,
        text: p.text,
        active: true,
      }))
    );
  } else {
    const newCategories = ["CAPF / BSF HCM", "CRPF HCM", "SSB HCM"] as const;
    const existingNewCount = await TypingPassageModel.countDocuments({
      category: { $in: newCategories },
    });
    if (existingNewCount === 0) {
      const missingPassages = TYPING_PASSAGES.filter((p) =>
        (newCategories as readonly string[]).includes(p.category)
      );
      if (missingPassages.length > 0) {
        await TypingPassageModel.insertMany(
          missingPassages.map((p) => ({
            category: p.category,
            language: p.language,
            title: p.title,
            targetWpm: p.targetWpm,
            isFreeDemo: p.isFreeDemo,
            text: p.text,
            active: true,
          }))
        );
      }
    }
  }

  return true;
}

export async function getTypingBootstrap(userId?: string) {
  const connected = await ensureTypingSeeded();

  if (!connected) {
    return {
      plans: DEFAULT_TYPING_PLANS.filter((p) => p.isActive),
      allPlans: DEFAULT_TYPING_PLANS,
      passages: TYPING_PASSAGES,
      coupon: DEFAULT_COUPON,
      subscription: null,
      results: [],
    };
  }

  const [plans, couponDoc, passages, userDoc, results] = await Promise.all([
    TypingPlanModel.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    CouponModel.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean(),
    TypingPassageModel.find({ active: true }).sort({ createdAt: 1 }).lean(),
    userId ? UserModel.findById(userId).select("typingSubscription").lean() : Promise.resolve(null),
    userId
      ? TypingResultModel.find({ userId })
          .sort({ createdAt: -1 })
          .limit(20)
          .lean()
      : Promise.resolve([]),
  ]);

  const mappedPlans: TypingPlanDTO[] = plans.map((p) => ({
    id: String(p._id),
    title: p.title,
    durationDays: p.durationDays,
    price: p.price,
    originalPrice: p.originalPrice,
    discountBadge: p.discountBadge || "",
    isActive: p.isActive,
    isPopular: p.isPopular,
    features: p.features,
    sortOrder: p.sortOrder,
  }));

  const mappedCoupon: CouponDTO | null = couponDoc
    ? {
        id: String(couponDoc._id),
        code: couponDoc.code,
        discountPercent: couponDoc.discountPercent,
        validUntil: couponDoc.validUntil.toISOString(),
        isActive: couponDoc.isActive,
        requireCouponBeforeCheckout: couponDoc.requireCouponBeforeCheckout,
      }
    : null;

  const sub = userDoc?.typingSubscription;
  const isSubActive =
    sub?.status === "active" &&
    (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now());

  return {
    plans: mappedPlans,
    passages: passages.map((p) => ({
      id: String(p._id),
      category: p.category,
      language: p.language,
      title: p.title,
      targetWpm: p.targetWpm,
      isFreeDemo: p.isFreeDemo,
      text: p.text,
    })),
    coupon: mappedCoupon,
    subscription: sub
      ? {
          planTitle: sub.planTitle,
          status:
            sub.status === "active" && !isSubActive ? "expired" : sub.status,
          expiresAt: sub.expiresAt ? sub.expiresAt.toISOString() : undefined,
          paymentRef: sub.paymentRef,
        }
      : null,
    results: results.map((r) => ({
      id: String(r._id),
      examCategory: r.examCategory,
      passageTitle: r.passageTitle,
      language: r.language,
      durationSec: r.durationSec,
      grossWpm: r.grossWpm,
      netWpm: r.netWpm,
      accuracyPct: r.accuracyPct,
      totalKeystrokes: r.totalKeystrokes,
      correctKeystrokes: r.correctKeystrokes,
      wrongKeystrokes: r.wrongKeystrokes,
      fullMistakes: r.fullMistakes,
      halfMistakes: r.halfMistakes,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}
