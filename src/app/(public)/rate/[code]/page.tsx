"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, MapPin, Star } from "lucide-react";
import { api, useApi } from "@/lib/hooks";
import { Button, ErrorState, PageSkeleton, Textarea } from "@/components/ui";
import { HeritageArt } from "@/components/art";
import { RealPhoto } from "@/components/real-photo";
import { cn, fmtDate } from "@/lib/utils";

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const TAGS = ["Easy entry", "Short queue", "Clean", "Helpful staff", "Great views", "Good for families", "Crowded", "Needs more shade"];

/** The page behind the "Rate your visit" link sent to the visitor's phone. Built for a thumb: big stars, one-tap tags, one button. No sign-in needed. */
export default function RateVisit() {
  const { code } = useParams<{ code: string }>();
  const { data, error, reload } = useApi<any>(`/api/rate/${encodeURIComponent(code)}`);
  const [rating, setRating] = useState(0), [tags, setTags] = useState<string[]>([]), [comment, setComment] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  if (error) return <div className="mx-auto max-w-md px-4 py-10"><ErrorState message={error} onRetry={reload} /></div>;
  if (!data) return <div className="mx-auto max-w-md px-4 py-10"><PageSkeleton /></div>;
  const d = data.destination;
  const shown = rating || data.mine?.rating || 0;
  async function submit() {
    setBusy(true);
    try {
      const text = [tags.length ? `${tags.join(", ")}.` : "", comment.trim()].filter(Boolean).join(" ");
      await api(`/api/rate/${encodeURIComponent(code)}`, { body: { rating: shown, comment: text || undefined } });
      setDone(true);
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto w-full max-w-md px-3 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-4 sm:pt-8">
      <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card">
        <div className="relative h-40 bg-forest sm:h-48">
          <HeritageArt slug={d.slug} type={d.type || "monument"} variant={2} className="absolute inset-0 h-full w-full" />
          <RealPhoto alt={d.name} sources={d.photo ? [d.photo] : undefined} wikiTitle={d.name} width={800} eager className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-ivory"><p className="text-xs uppercase tracking-widest text-ivory/80">Thank you for visiting</p><h1 className="font-display text-2xl leading-tight sm:text-3xl">{d.name}</h1>{d.place && <p className="mt-0.5 flex items-center gap-1 text-sm text-ivory/85"><MapPin className="h-3.5 w-3.5" aria-hidden />{d.place}</p>}</div>
        </div>
        {done ? (
          <div className="space-y-3 p-6 text-center" role="status">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden />
            <h2 className="text-2xl">Thank you!</h2>
            <p className="text-ink/75">Your {shown}-star rating helps other visitors plan their day.</p>
            <Link href="/destinations" className="inline-flex h-12 items-center justify-center rounded-xl bg-forest px-6 text-ivory">Explore more heritage sites</Link>
          </div>
        ) : (
          <div className="space-y-5 p-5">
            <div><h2 className="text-xl">How was your visit?</h2><p className="mt-1 text-sm text-ink/70">Visited {fmtDate(data.visitDate)}. It takes about 30 seconds.</p></div>
            <div>
              <div role="radiogroup" aria-label="Your rating" className="flex justify-between gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={shown === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}
                    className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta active:scale-95 sm:h-16">
                    <Star className={cn("h-10 w-10 transition-colors sm:h-11 sm:w-11", n <= shown ? "fill-amber-400 text-amber-500" : "text-ink/25")} />
                  </button>))}
              </div>
              <p className="mt-1 h-6 text-center text-sm font-medium text-forest" aria-live="polite">{WORDS[shown]}</p>
            </div>
            {shown > 0 && <>
              <div><p className="text-sm text-ink/70">What stood out? (optional)</p>
                <div className="mt-2 flex flex-wrap gap-2">{TAGS.map((t) => { const on = tags.includes(t); return <button key={t} type="button" aria-pressed={on} onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])} className={cn("min-h-[40px] rounded-full border px-3.5 text-sm", on ? "border-forest bg-forest text-ivory" : "border-forest/25 bg-white text-forest")}>{t}</button>; })}</div></div>
              <div><label htmlFor="c" className="sr-only">Anything else you would like to add</label><Textarea id="c" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={800} placeholder="Anything else other visitors should know?" className="min-h-[96px]" /></div>
              <Button size="lg" className="h-12 w-full text-base" loading={busy} onClick={submit}>{data.mine ? "Update my rating" : "Submit rating"}</Button>
            </>}
          </div>)}
      </div>
    </div>
  );
}
