"use client";

import ArticleBody from '@/components/blog/ArticleBody';
import { parseBlogArticle } from '@/lib/blogArticle';
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { publish, updatePost } from "@/app/admin/actions";
import type { EditablePost } from "@/lib/blogStore";

const field = "w-full rounded-xl border border-line bg-background px-4 py-2.5 text-foreground";
const label = "block space-y-2 text-sm font-medium";

const formats = [
  ["Heading 2", "## ", "Section heading", ""],
  ["Heading 3", "### ", "Subheading", ""],
  ["Heading 4", "#### ", "Smaller heading", ""],
  ["Bold", "**", "Bold text", "**"],
  ["Italic", "*", "Italic text", "*"],
  ["Bullets", "- ", "List item", ""],
  ["Numbered list", "1. ", "List item", ""],
  ["Quote", "> ", "Quote", ""],
  ["Link", "[", "Link text", "](https://example.com)"],
  ["Code block", "\x60\x60\x60\n", "Code", "\n\x60\x60\x60"],
] as const;

export default function BlogEditor({ categories, post }: { categories: string[]; post?: EditablePost }) {
  const router = useRouter();
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [original] = useState(() => parseBlogArticle(post?.content ?? ""));
  const [content, setContent] = useState(original.body);
  const [preview, setPreview] = useState<FormData | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  useEffect(() => {
    if (coverUrl) return () => URL.revokeObjectURL(coverUrl);
  }, [coverUrl]);

  const previewText = (key: string) => String(preview?.get(key) ?? "").trim();
  const previewTags = previewText("tags").split(",").map((tag) => tag.trim()).filter(Boolean);
  const previewImage = coverUrl || post?.imageUrl;
  const contentField = useRef<HTMLTextAreaElement>(null);

  function insertFormat([, prefix, placeholder, suffix]: typeof formats[number]) {
    const input = contentField.current;
    if (!input) return;
    const { selectionStart, selectionEnd } = input;
    const before = content.slice(0, selectionStart);
    const after = content.slice(selectionEnd);
    const selected = content.slice(selectionStart, selectionEnd) || placeholder;
    const inline = prefix === "**" || prefix === "*" || prefix === "[";
    const startBreak = inline || !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const endBreak = inline || !after || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    const next = before + startBreak + prefix + selected + suffix + endBreak + after;
    if (next.length > 40000) return;
    setContent(next);
    requestAnimationFrame(() => {
      const start = selectionStart + startBreak.length + prefix.length;
      input.focus();
      input.setSelectionRange(start, start + selected.length);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const cover = data.get("cover");
    setError("");
    if (cover instanceof File && cover.size > 3 * 1024 * 1024) {
      setError("Choose a cover image up to 3 MB.");
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const result = post ? await updatePost(post.slug, post.revision, data) : await publish(data);
      if (result.error) {
        setError(result.error);
      } else if (result.slug) {
        router.push(`/admin?changed=${post ? "updated" : "created"}`);
      }
    } catch {
      setError("The change could not be saved. Your entries are still here. Try again.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-foreground/10 bg-surface/80 p-5 sm:p-8">
      <fieldset disabled={pending} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>
          <span>Title</span>
          <input name="title" required maxLength={160} defaultValue={post?.title} className={field} />
        </label>
        <label className={label}>
          <span>Category</span>
          <input name="category" required maxLength={40} list="blog-categories" defaultValue={post?.category} className={field} />
          <datalist id="blog-categories">
            {categories.map((category) => <option key={category} value={category} />)}
          </datalist>
        </label>
        <label className={label}>
          <span>Author (optional)</span>
          <input name="author" maxLength={100} placeholder="AxStudios" defaultValue={post?.author} className={field} />
        </label>
        <label className={`${label} sm:col-span-2`}>
          <span>{post ? "Article URL" : "URL slug (optional)"}</span>
          {post ? (
            <span className="block break-all text-sm text-secondary-text">/blogs/{post.slug}</span>
          ) : (
            <input name="slug" maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="Created from the title if left blank" className={field} />
          )}
        </label>
        {post && (
          <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-xl border border-foreground/10 sm:col-span-2">
            <Image src={post.imageUrl} unoptimized={post.imageUrl.startsWith("https://")} alt={post.imageAlt} fill sizes="320px" className="object-cover" />
          </div>
        )}
        <label className={`${label} sm:col-span-2`}>
          <span>{post ? "Replace cover image (optional)" : "Cover image"}</span>
          <input type="file" name="cover" required={!post} accept="image/jpeg,image/png,image/webp" className={`${field} file:mr-3 file:rounded-lg file:border-0 file:bg-field file:px-3 file:py-1.5 file:text-foreground`} />
          <span className="block text-xs text-secondary-text">JPEG, PNG, or WebP up to 3 MB.</span>
        </label>
        <label className={`${label} sm:col-span-2`}>
          <span>Cover image description</span>
          <input name="imageAlt" required={!post} maxLength={200} defaultValue={post?.imageAlt} className={field} />
        </label>
        <label className={`${label} sm:col-span-2`}>
          <span>Summary</span>
          <textarea name="summary" rows={3} required maxLength={300} defaultValue={post?.summary} className={field} />
        </label>
        <label className="block space-y-2 text-sm font-medium sm:col-span-2">
          <span>Tags (optional)</span>
          <input name="tags" maxLength={280} defaultValue={original.tags.join(", ")} placeholder="AI, investing, market trends" className={field} />
          <span className="block text-xs text-secondary-text">Separate up to 8 tags with commas. Each tag can have up to 32 characters.</span>
        </label>
        <label className={label}>
          <span>Event date (optional)</span>
          <input name="eventDate" type="date" max="9999-12-31" defaultValue={original.eventDate} className={field} />
          <span className="block text-xs text-secondary-text">Add a date to feature this article in Upcoming Events until the event has passed.</span>
        </label>
        <div className="min-w-0 space-y-2 sm:col-span-2">
          <label htmlFor="blog-content" className="text-sm font-medium">Article content</label>
          <div role="group" aria-label="Article formatting" className="flex flex-wrap gap-2">
            {formats.map((format) => (
              <button key={format[0]} type="button" onClick={() => insertFormat(format)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium hover:bg-field">
                {format[0]}
              </button>
            ))}
          </div>
          <textarea id="blog-content" ref={contentField} name="content" rows={12} required maxLength={40000} value={content} onChange={(event) => setContent(event.target.value)} className={field} />
          <p className="text-xs text-secondary-text">Select text and choose a formatting option, or write directly in Markdown.</p>
        </div>

      </fieldset>
      {error && <p role="alert" className="mt-4 text-sm text-[rgb(var(--accent-text))]">{error}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={pending}
          aria-expanded={Boolean(preview)}
          aria-controls="blog-preview"
          onClick={(event) => {
            const form = event.currentTarget.form;
            if (preview || !form) {
              setPreview(null);
              setCoverUrl("");
              return;
            }
            const draft = new FormData(form);
            const cover = draft.get("cover");
            if (cover instanceof File && cover.size > 0 && cover.size <= 3 * 1024 * 1024 &&
                ["image/jpeg", "image/png", "image/webp"].includes(cover.type)) {
              setCoverUrl(URL.createObjectURL(cover));
            }
            setPreview(draft);
          }}
          className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:bg-field"
        >
          {preview ? "Close preview" : "Preview article"}
        </button>
        <button type="submit" disabled={pending} className="rounded-full bg-[rgb(var(--primary))] px-5 py-3 text-sm font-semibold text-[#24100b] disabled:opacity-60">
          {pending ? "Saving…" : post ? "Save changes" : "Publish article"}
        </button>
        <Link href="/admin" className="text-sm text-secondary-text hover:text-foreground">Cancel</Link>
      </div>
      <section id="blog-preview" hidden={!preview} aria-labelledby="blog-preview-title" className="mt-8 border-t border-line pt-6">
        {preview && (
          <>
            <h2 id="blog-preview-title" className="text-sm font-semibold text-secondary-text">Unpublished article preview</h2>
            <article className="mx-auto mt-4 max-w-3xl break-words">
              <header className="border-b border-foreground/10 pb-8">
                <p className="text-sm font-semibold uppercase tracking-widest text-[rgb(var(--accent-text))]">{previewText("category")}</p>
                <h3 className="mt-3 text-3xl font-bold text-foreground sm:text-5xl">{previewText("title") || "Untitled article"}</h3>
                <p className="mt-4 text-lg leading-relaxed text-secondary-text">{previewText("summary")}</p>
                {previewText("eventDate") && <p className="mt-4 text-sm">Event date <time dateTime={previewText("eventDate")}>{previewText("eventDate")}</time></p>}
                <p className="mt-4 text-sm text-secondary-text">{previewText("author") || "AxStudios"}</p>
              </header>
              {previewImage && (
                <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl border border-foreground/10 bg-field">
                  <Image src={previewImage} unoptimized={Boolean(coverUrl) || previewImage.startsWith("https://")} alt={previewText("imageAlt") || post?.imageAlt || ""} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
                </div>
              )}
              <div className="pt-8"><ArticleBody content={previewText("content")} /></div>
              {previewTags.length > 0 && (
                <ul aria-label="Article tags" className="mt-8 flex flex-wrap gap-2">
                  {previewTags.map((tag, index) => <li key={index} className="rounded-full border border-line px-3 py-1 text-sm text-secondary-text">{tag}</li>)}
                </ul>
              )}
            </article>
          </>
        )}
      </section>
    </form>
  );
}
