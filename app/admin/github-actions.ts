"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { listPublicRepositories } from "@/lib/github-repositories";
import { Project } from "@/lib/models";

export async function importRepository(_previous: { message: string }, form: FormData): Promise<{ message: string }> {
  await requireAdmin();
  const value = form.get("repositoryId");
  if (typeof value !== "string" || !/^[1-9]\d{0,15}$/.test(value) || !Number.isSafeInteger(Number(value))) return { message: "올바른 저장소를 선택해 주세요." };
  try {
    const { repos } = await listPublicRepositories();
    const repo = repos.find((item) => item.id === Number(value));
    if (!repo) return { message: "공개 저장소를 찾을 수 없습니다. 목록을 새로고침해 주세요." };
    await connectToDatabase();
    await Project.init();
    const updated = await Project.findOneAndUpdate(
      { "github.repositoryId": repo.id },
      {
        $set: { "github.repositoryId": repo.id, "github.fullName": repo.fullName, "github.defaultBranch": repo.defaultBranch, "github.language": repo.language, "github.stars": repo.stars, "github.pushedAt": repo.pushedAt ?? null, "github.syncedAt": new Date() },
        $setOnInsert: { title: repo.name, slug: `github-${repo.id}`, summary: repo.description, repositoryUrl: repo.url, technologies: repo.language ? [repo.language] : [], status: "draft", sortOrder: 0, featured: false },
      },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
    );
    if (!updated) throw new Error("project_update_failed");
    revalidatePath("/admin");
    revalidatePath("/admin/github");
    return { message: "가져오기를 완료했습니다. 관리자 화면에서 내용을 확인해 주세요." };
  } catch (error) {
    if (error instanceof Error && error.message === "github_rate_limit") return { message: "GitHub 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요." };
    return { message: "가져오지 못했습니다. GitHub 및 데이터베이스 연결 상태를 확인해 주세요." };
  }
}
