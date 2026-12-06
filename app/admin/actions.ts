"use server";

import mongoose, { type Model } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { isContentKind, parseContent, InputError, type ContentKind } from "@/lib/admin-content";
import { connectToDatabase } from "@/lib/db";
import { Profile, Skill, Credential, Timeline, Project, JourneyPhoto } from "@/lib/models";
import { prepareThumbnail, ThumbnailError } from "@/lib/thumbnail";
import { thumbnailPath, journeyPhotoPath } from "@/lib/thumbnail-path";

function modelFor(kind: ContentKind): Model<Record<string, unknown>> {
  return ({ skill: Skill, credential: Credential, timeline: Timeline, journeyPhoto: JourneyPhoto, project: Project }[kind]) as unknown as Model<Record<string, unknown>>;
}

function messageUrl(message: string, kind: string) {
  return `/admin?message=${encodeURIComponent(message)}#${kind}`;
}

export type SaveState = { ok: boolean; message: string; thumbnailUrl?: string };

export async function saveContent(_previous: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const kind = form.get("kind");
  const id = form.get("id");
  if (typeof kind !== "string" || (kind !== "profile" && !isContentKind(kind))) return { ok: false, message: "잘못된 요청입니다." };
  if (kind !== "profile" && (typeof id !== "string" || (id !== "new" && !/^[a-f\d]{24}$/i.test(id)))) return { ok: false, message: "잘못된 항목입니다." };

  let error: string | undefined;
  let thumbnailUrl: string | undefined;
  try {
    const data = parseContent(kind, form);
    let thumbnail: Buffer | undefined;
    const remove = form.get("removeThumbnail");
    if (kind === "project" || kind === "journeyPhoto") {
      if (remove !== null && remove !== "on") throw new InputError("썸네일 설정을 확인해 주세요.");
      if (kind === "journeyPhoto" && remove !== null) throw new InputError("사진을 삭제하려면 사진 항목을 삭제해 주세요.");
      const file = form.get("thumbnailFile");
      if (file !== null && !(file instanceof File)) throw new InputError("이미지 파일을 확인해 주세요.");
      if (file instanceof File && file.size > 0) {
        if (remove === "on") throw new InputError("새 이미지를 올리거나 기존 이미지를 삭제해 주세요.");
        thumbnail = await prepareThumbnail(file);
      }
    }
    await connectToDatabase();
    if (kind === "profile") {
      const doc = await Profile.findOne({ key: "primary" }) ?? new Profile({ key: "primary" });
      doc.set(data);
      await doc.save();
    } else {
      const model = modelFor(kind);
      const doc = id === "new" ? new model() : await model.findById(id);
      if (!doc) throw new InputError("해당 항목을 찾을 수 없습니다.");
      if (kind === "journeyPhoto" && !thumbnail && !doc.get("thumbnail.updatedAt")) throw new InputError("사진 파일을 선택해 주세요.");
      doc.set(data);
      if ((kind === "project" || kind === "journeyPhoto") && thumbnail) {
        doc.set("thumbnail.data", thumbnail);
        doc.set("thumbnail.updatedAt", new Date());
      } else if (kind === "project" && remove === "on") doc.set("thumbnail", undefined);
      await doc.save();
      if (kind === "project") thumbnailUrl = thumbnailPath(String(doc._id), doc.get("thumbnail.updatedAt"));
      if (kind === "journeyPhoto") thumbnailUrl = journeyPhotoPath(String(doc._id), doc.get("thumbnail.updatedAt"));
    }
  } catch (err) {
    if (err instanceof InputError) error = err.message;
    else if (err instanceof ThumbnailError) error = err.message;
    else if (err instanceof mongoose.Error.ValidationError) error = "입력값을 다시 확인해 주세요.";
    else if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) error = "이미 사용 중인 페이지 주소입니다. 다른 주소를 입력해 주세요.";
    else error = "저장하지 못했습니다. 데이터베이스 연결 상태를 확인해 주세요.";
  }
  if (error) return { ok: false, message: error };
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "저장했습니다.", ...((kind === "project" || kind === "journeyPhoto") ? { thumbnailUrl: thumbnailUrl || "" } : {}) };
}

export async function deleteContent(form: FormData) {
  await requireAdmin();
  const kind = form.get("kind");
  const id = form.get("id");
  if (typeof kind !== "string" || !isContentKind(kind) || typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) redirect(messageUrl("잘못된 요청입니다.", "content"));
  let message = "삭제했습니다.";
  try {
    await connectToDatabase();
    const result = await modelFor(kind).deleteOne({ _id: id });
    if (!result.deletedCount) message = "해당 항목을 찾을 수 없습니다.";
  } catch { message = "삭제하지 못했습니다. 데이터베이스 연결 상태를 확인해 주세요."; }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect(messageUrl(message, kind));
}
