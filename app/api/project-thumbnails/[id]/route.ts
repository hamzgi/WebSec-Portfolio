import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return new Response(null, { status: 404 });
  try {
    await connectToDatabase();
    const project = await Project.findById(id).select("status +thumbnail.data");
    if (!project?.thumbnail?.data) return new Response(null, { status: 404 });
    if (project.status !== "published") {
      const session = await auth();
      if (!session?.user) return new Response(null, { status: 404 });
    }
    return new Response(new Uint8Array(project.thumbnail.data), { headers: {
      "Content-Type": "image/webp", "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
    } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
