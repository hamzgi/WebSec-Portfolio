"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { fields, type EditableKind } from "@/lib/admin-content";
import { saveContent, type SaveState } from "./actions";
import styles from "./panel.module.css";
import ProjectMarkdown from "@/app/project-markdown";

type Values = Record<string, string>;

function safePreviewUrl(value: string): string {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : ""; }
  catch { return ""; }
}

export function Editor({ kind, id, initialValues, initialThumbnailUrl = "" }: { kind: EditableKind; id?: string; initialValues: Values; initialThumbnailUrl?: string }) {
  const hasImage = kind === "project" || kind === "journeyPhoto";
  const [values, setValues] = useState(initialValues);
  const [savedThumbnail, setSavedThumbnail] = useState(initialThumbnailUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [state, action, pending] = useActionState(async (previous: SaveState, data: FormData) => {
    // React can reset file inputs after a rejected save; retain the selected File for retry.
    if (hasImage && selectedFile) data.set("thumbnailFile", selectedFile);
    return saveContent(previous, data);
  }, { ok: false, message: "" });
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [removeThumbnail, setRemoveThumbnail] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!state.ok) return;
    if (id === "new") setValues({ status: "draft", sortOrder: "0" });
    if (hasImage) {
      setSavedThumbnail(id === "new" ? "" : state.thumbnailUrl || "");
      setSelectedFile(null);
      setRemoveThumbnail(false);
      setFileError("");
      if (fileInput.current) fileInput.current.value = "";
    }
  }, [state, id, kind, hasImage]);
  useEffect(() => {
    if (!selectedFile) { setPreview(""); return; }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);
  function change(name: string, value: string) { setValues((current) => ({ ...current, [name]: value })); }
  const visiblePreview = preview || (!removeThumbnail ? savedThumbnail : "") || safePreviewUrl(values.imageUrl || "");
  return (
    <form action={action} className={styles.editor}>
      <input type="hidden" name="kind" value={kind} />
      {kind !== "profile" && <input type="hidden" name="id" value={id} />}
      <div className={styles.fields}>
        {fields[kind].map((field) => (
          <label key={field.name} className={field.type === "textarea" ? styles.wide : undefined}>
            <span>{field.label}{field.required && " *"}</span>
            {field.type === "textarea" ? (
              <textarea name={field.name} value={values[field.name] || ""} onChange={(e) => change(field.name, e.target.value)} required={field.required} maxLength={field.max} rows={4} />
            ) : (
              <input name={field.name} type={field.type || "text"} value={values[field.name] || ""} onChange={(e) => change(field.name, e.target.value)} required={field.required} maxLength={field.max} />
            )}
            {kind === "project" && field.name === "description" && <small className={styles.markdownHint}>Markdown 지원: 제목, 굵게, 목록, 링크, 이미지, 표, 코드 블록. HTML은 표시되지 않습니다.</small>}
          </label>
        ))}
        <label><span>공개 상태</span><select name="status" value={values.status || "draft"} onChange={(e) => change("status", e.target.value)}><option value="draft">임시저장</option><option value="published">공개</option></select></label>
        {kind !== "profile" && <>
          <label><span>표시 순서 (작을수록 먼저)</span><input name="sortOrder" type="number" min="-99999" max="99999" step="1" value={values.sortOrder ?? "0"} onChange={(e) => change("sortOrder", e.target.value)} required /></label>
        </>}
        {kind === "project" && <label className={styles.checkbox}><input name="featured" type="checkbox" checked={values.featured === "true"} onChange={(e) => change("featured", String(e.target.checked))} /><span>대표 프로젝트로 표시</span></label>}
      </div>
      {kind === "project" && <details className={styles.markdownPreview}>
        <summary>상세 설명 미리보기</summary>
        {values.description?.trim() ? <ProjectMarkdown content={values.description} className={styles.projectDescription} tableClassName={styles.markdownTable} /> : <p className={styles.markdownHint}>상세 설명을 입력하면 이곳에서 미리 볼 수 있습니다.</p>}
      </details>}
      {hasImage && <div className={styles.thumbnailEditor}>
        <label><span>{kind === "journeyPhoto" ? "활동 사진 파일" : "썸네일 파일"}</span><input ref={fileInput} name="thumbnailFile" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
          const file = event.target.files?.[0] || null;
          setFileError("");
          if (file && file.size === 0) { setFileError("이미지 파일이 비어 있습니다."); event.target.value = ""; setSelectedFile(null); return; }
          if (file && file.size > 3 * 1024 * 1024) { setFileError("이미지는 3MB 이하의 파일을 선택해 주세요."); event.target.value = ""; setSelectedFile(null); return; }
          if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setFileError("JPG, PNG 또는 WebP 파일을 선택해 주세요."); event.target.value = ""; setSelectedFile(null); return; }
          setSelectedFile(file);
          if (file) setRemoveThumbnail(false);
        }} /></label>
        <p>JPG, PNG, 정지 WebP · 최대 3MB, 1,600만 픽셀. {kind === "journeyPhoto" ? "다른 파일을 선택하면 기존 사진이 교체됩니다." : "파일을 올리면 이미지 주소보다 우선 적용됩니다."}</p>
        {fileError && <p role="alert" className={styles.fileError}>{fileError}</p>}
        {visiblePreview && <img className={styles.thumbnailPreview} src={visiblePreview} alt={kind === "journeyPhoto" ? "활동 사진 미리보기" : "썸네일 미리보기"} referrerPolicy="no-referrer" />}
        {kind === "project" && savedThumbnail && !selectedFile && <label className={styles.removeThumbnail}><input name="removeThumbnail" type="checkbox" checked={removeThumbnail} onChange={(event) => setRemoveThumbnail(event.target.checked)} /> 업로드한 썸네일 삭제</label>}
      </div>}
      {kind === "profile" && <p className={styles.formMessage}>공개하면 이름, 소개, 관심 분야와 연락처가 모두 공개 페이지에 표시됩니다.</p>}
      <button className={styles.save} type="submit" disabled={pending}>{pending ? "저장 중…" : "저장하기"} <span aria-hidden="true">↗</span></button>
      {state.message && <p role="status" className={styles.formMessage}>{state.message}</p>}
    </form>
  );
}
