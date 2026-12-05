import Link from "next/link";
import { IconCheck, IconStarFilled } from "@tabler/icons-react";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";

export interface AuthBrandPanelProps {
  headline?: React.ReactNode;
  subtitle?: string;
}

const POINTS = ["14 question types", "Link, QR code and embed", "CSV and JSON export"];

/** Left half of every auth page: the ink band with a small stack of sample form cards. */
export function AuthBrandPanel({
  headline = (
    <>
      Forms people actually <span className="text-brand">finish.</span>
    </>
  ),
  subtitle = "Drag in your questions, share the link and read every response in one place.",
}: AuthBrandPanelProps) {
  return (
    <div className="ink-section flex h-full flex-col justify-between gap-8 overflow-y-auto p-10 xl:p-14">
      <Link href="/" className="inline-flex w-fit items-center gap-2.5">
        <ReplyFormLogo size={32} priority />
        <span className="text-xl font-semibold">ReplyForm</span>
      </Link>

      <div>
        <h2 className="max-w-lg text-balance text-5xl font-semibold leading-[1] xl:text-6xl">
          {headline}
        </h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-white/60">{subtitle}</p>

        <div aria-hidden className="mt-12 max-w-sm [@media(max-height:760px)]:hidden">
          <div className="animate-rise -rotate-3 rounded-3xl bg-brand p-6 text-brand-ink">
            <p className="text-xs font-bold">Question 1</p>
            <p className="mt-1 text-xl font-semibold">How was your experience?</p>
            <div className="mt-4 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <IconStarFilled key={n} className={n === 5 ? "size-7 opacity-25" : "size-7"} />
              ))}
            </div>
          </div>
          <div
            style={{ animationDelay: "160ms" }}
            className="animate-rise relative -mt-2 ml-14 rotate-2 rounded-3xl bg-white p-5 text-foreground shadow-2xl"
          >
            <p className="text-xs font-bold text-muted-foreground">Question 2</p>
            <p className="mt-1 text-lg font-semibold">What should we improve?</p>
            <p className="mt-4 border-b-2 border-foreground pb-2 text-sm text-muted-foreground">
              Type your answer
            </p>
          </div>
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
        {POINTS.map((p) => (
          <li key={p} className="flex items-center gap-1.5">
            <IconCheck className="size-4 text-brand" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
