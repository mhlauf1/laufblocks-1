import { z } from "zod";

export const createCheckoutSchema = z.object({
  planType: z.enum(["individual", "monthly", "lifetime"]),
  templateSlug: z.string().min(1).optional(),
  stripePriceId: z.string().min(1).optional(),
}).refine(
  (data) => {
    // Individual purchases require both templateSlug and stripePriceId
    if (data.planType === "individual") {
      return !!data.templateSlug && !!data.stripePriceId;
    }
    return true;
  },
  { message: "Individual purchases require templateSlug and stripePriceId" }
);

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;

export const downloadRequestSchema = z.object({
  slug: z.string().min(1, "Template slug is required"),
  version: z.string().min(1).optional(),
});

export type DownloadRequestInput = z.infer<typeof downloadRequestSchema>;

export const checkoutMetadataSchema = z.object({
  userId: z.string().min(1),
  planType: z.enum(["individual", "monthly", "lifetime"]),
  templateSlug: z.string().optional(),
});

export type CheckoutMetadata = z.infer<typeof checkoutMetadataSchema>;
