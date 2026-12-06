import "server-only";
import { connectToDatabase } from "@/lib/db";
import { Profile, Project, Skill, Credential, Timeline, JourneyPhoto } from "@/lib/models";
import { thumbnailPath, journeyPhotoPath } from "@/lib/thumbnail-path";

export type PublicPortfolio = {
  available: boolean;
  profile: null | { displayName: string; headline: string; introduction: string; interests: string[]; email: string; githubUrl: string; linkedInUrl: string; websiteUrl: string };
  projects: { id: string; title: string; slug: string; summary: string; technologies: string[]; featured: boolean; imageUrl: string }[];
  skills: { id: string; name: string; category: string }[];
  credentials: { id: string; name: string; issuer: string; issuedAt: string; credentialUrl: string }[];
  timeline: { id: string; title: string; organization: string; description: string; startDate: string; endDate: string }[];
  journeyPhotos: { id: string; title: string; imageUrl: string }[];
};

export function publicHttpUrl(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

function stringValue(value: unknown): string { return typeof value === "string" ? value : ""; }
function textArray(value: unknown): string[] { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.length > 0) : []; }
function dateValue(value: unknown): string { return value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString().slice(0, 10) : ""; }
const empty: PublicPortfolio = { available: false, profile: null, projects: [], skills: [], credentials: [], timeline: [], journeyPhotos: [] };

/** Public-only projections; drafts and legacy profiles without an explicit status never leave the server. */
export async function getPublicPortfolio(): Promise<PublicPortfolio> {
  try {
    await connectToDatabase();
    const [profile, projects, skills, credentials, timeline, journeyPhotos] = await Promise.all([
      Profile.findOne({ key: "primary", status: "published" }).select("displayName headline introduction interests email githubUrl linkedInUrl websiteUrl").lean(),
      Project.find({ status: "published" }).select("title slug summary technologies featured imageUrl thumbnail.updatedAt").sort({ featured: -1, sortOrder: 1, createdAt: -1, _id: 1 }).lean(),
      Skill.find({ status: "published" }).select("name category").sort({ sortOrder: 1, createdAt: -1, _id: 1 }).lean(),
      Credential.find({ status: "published" }).select("name issuer issuedAt credentialUrl").sort({ sortOrder: 1, createdAt: -1, _id: 1 }).lean(),
      Timeline.find({ status: "published" }).select("title organization description startDate endDate").sort({ sortOrder: 1, startDate: 1, _id: 1 }).lean(),
      JourneyPhoto.find({ status: "published" }).select("title thumbnail.updatedAt").sort({ sortOrder: 1, createdAt: -1, _id: 1 }).lean(),
    ]);
    const email = stringValue(profile?.email);
    return {
      available: true,
      profile: profile ? { displayName: stringValue(profile.displayName), headline: stringValue(profile.headline), introduction: stringValue(profile.introduction), interests: textArray(profile.interests), email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "", githubUrl: publicHttpUrl(profile.githubUrl), linkedInUrl: publicHttpUrl(profile.linkedInUrl), websiteUrl: publicHttpUrl(profile.websiteUrl) } : null,
      projects: projects.filter((p) => typeof p.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)).map((p) => ({ id: String(p._id), title: stringValue(p.title), slug: p.slug, summary: stringValue(p.summary), technologies: textArray(p.technologies), featured: p.featured === true, imageUrl: thumbnailPath(String(p._id), p.thumbnail?.updatedAt) || publicHttpUrl(p.imageUrl) })),
      skills: skills.map((s) => ({ id: String(s._id), name: stringValue(s.name), category: stringValue(s.category) })),
      credentials: credentials.map((c) => ({ id: String(c._id), name: stringValue(c.name), issuer: stringValue(c.issuer), issuedAt: dateValue(c.issuedAt), credentialUrl: publicHttpUrl(c.credentialUrl) })),
      timeline: timeline.map((t) => ({ id: String(t._id), title: stringValue(t.title), organization: stringValue(t.organization), description: stringValue(t.description), startDate: dateValue(t.startDate), endDate: dateValue(t.endDate) })),
      journeyPhotos: journeyPhotos.map((photo) => ({ id: String(photo._id), title: stringValue(photo.title), imageUrl: journeyPhotoPath(String(photo._id), photo.thumbnail?.updatedAt) })).filter((photo) => Boolean(photo.imageUrl)),
    };
  } catch (error) {
    const category = !process.env.MONGODB_URI ? "missing_configuration" : error instanceof Error && error.name === "MongooseServerSelectionError" ? "server_selection" : "other";
    console.error(`Public content unavailable: ${category}`);
    return empty;
  }
}
