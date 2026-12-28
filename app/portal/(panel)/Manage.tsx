"use client";

import { useState } from "react";
import { deletePublished, setShown } from "../actions";
import { Save } from "./controls";

/** See it, take it off the site, or delete it. The same for posts and projects. `author` is who gets the email. */
export function Manage({ kind, id, title, live, see, author, children }: { kind: "article" | "project"; id: string; title: string; live: boolean; see: string; author?: string; children?: React.ReactNode }) {
  const [sure, setSure] = useState(false);
  return (
    <form action={setShown} className="adm-manage">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      {author && <label>Reason, if you hide or delete it. We email it to {author}.<input name="note" maxLength={600} placeholder="You can leave this empty" /></label>}
      {children}
      {live && <a className="adm-link" href={see} target="_blank">See it</a>}
      <Save className="adm-btn adm-btn-sm is-ghost" name="show" value={live ? "0" : "1"}>{live ? "Hide from the site" : "Show on the site"}</Save>
      {!sure ? <button type="button" className="adm-link adm-danger" onClick={() => setSure(true)}>Delete</button> : <>
        <Save className="adm-btn adm-btn-sm is-danger" formAction={deletePublished}>{`Delete “${title.length > 30 ? `${title.slice(0, 30)}…` : title}” for good`}</Save>
        <button type="button" className="adm-link" onClick={() => setSure(false)}>Keep</button>
      </>}
    </form>
  );
}
