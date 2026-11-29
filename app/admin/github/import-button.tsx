"use client";

import { useActionState } from "react";
import { importRepository } from "../github-actions";
import styles from "../panel.module.css";

export function ImportButton({ repositoryId, imported }: { repositoryId: number; imported: boolean }) {
  const [state, action, pending] = useActionState(importRepository, { message: "" });
  return <form action={action} className={styles.importForm}>
    <input type="hidden" name="repositoryId" value={repositoryId} />
    <button className={styles.save} disabled={pending} type="submit">{pending ? "가져오는 중…" : imported ? "정보 동기화" : "가져오기"}</button>
    {state.message && <p role="status" className={styles.formMessage}>{state.message}</p>}
  </form>;
}
