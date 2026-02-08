import { defineQuery } from "next-sanity";

// ── Shared Fragments ──────────────────────────────────────────

const imageFragment = /* groq */ `
  asset->{
    _id,
    url,
    metadata { lqip, dimensions { width, height } }
  },
  alt,
  hotspot,
  crop
`;

const templateCardFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  shortDescription,
  price,
  status,
  templateType,
  techStack,
  thumbnail {
    ${imageFragment}
  },
  industries[]->{ _id, name, "slug": slug.current, icon }
`;

// ── Template Queries ──────────────────────────────────────────

/** All published/free templates for browse grid */
export const TEMPLATES_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && status in ["published", "free"]] | order(title asc) {
    ${templateCardFields}
  }
`);

/** Templates filtered by templateType */
export const TEMPLATES_BY_TYPE_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && status in ["published", "free"] && templateType == $type] | order(title asc) {
    ${templateCardFields}
  }
`);

/** Templates filtered by industry reference */
export const TEMPLATES_BY_INDUSTRY_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && status in ["published", "free"] && $industryId in industries[]._ref] | order(title asc) {
    ${templateCardFields}
  }
`);

/** Total count of published/free templates */
export const TEMPLATES_COUNT_QUERY = defineQuery(/* groq */ `
  count(*[_type == "template" && status in ["published", "free"]])
`);

/** Full template by slug (detail page) */
export const TEMPLATE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    description,
    price,
    stripePriceId,
    status,
    templateType,
    techStack,
    thumbnail {
      ${imageFragment}
    },
    heroImage {
      ${imageFragment}
    },
    screenshots[] {
      ${imageFragment},
      caption
    },
    previewUrl,
    prompts[] {
      _key,
      title,
      description,
      promptText,
      targetFile,
      difficulty,
      tool
    },
    industries[]->{ _id, name, "slug": slug.current, icon },
    version,
    fileSize,
    setupTime,
    features,
    includes
  }
`);

/** Top 4 featured templates for homepage */
export const FEATURED_TEMPLATES_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && status in ["published", "free"]] | order(_createdAt desc) [0...4] {
    ${templateCardFields}
  }
`);

/** All slugs for generateStaticParams */
export const TEMPLATE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "template" && defined(slug.current)]{ "slug": slug.current }
`);

// ── Industry Queries ──────────────────────────────────────────

/** All industries for filter dropdowns */
export const INDUSTRIES_QUERY = defineQuery(/* groq */ `
  *[_type == "industry"] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    description,
    icon
  }
`);
