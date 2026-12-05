"use client";

import { useState, type FormEvent } from "react";
import { IconArrowRight, IconCheck, IconRefresh, IconStarFilled } from "@tabler/icons-react";
import { cn } from "~/lib/utils";

const GOALS = ["Collect leads", "Take RSVPs", "Get feedback"];

/** Three-question form visitors can actually fill in. Nothing is sent anywhere. */
export function HeroDemo() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);

  const reset = () => {
    setStep(0);
    setGoal("");
    setName("");
    setRating(0);
  };

  const submitName = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) setStep(2);
  };

  return (
    <div className="ink-section rounded-[2rem] p-6 shadow-[0_40px_80px_-40px_rgba(18,16,11,0.7)] sm:p-8">
      <div className="flex items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-brand transition-all duration-500"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
        <button
          type="button"
          onClick={reset}
          aria-label="Restart demo"
          className="cursor-pointer text-white/50 hover:text-white"
        >
          <IconRefresh className="size-4" />
        </button>
      </div>

      <div key={step} className="animate-rise flex min-h-[320px] flex-col justify-center py-6">
        {step === 0 && (
          <>
            <p className="text-sm font-semibold text-brand">Question 1 of 3</p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
              What will your first form do?
            </h2>
            <div className="mt-6 space-y-2.5">
              {GOALS.map((g, i) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGoal(g);
                    setStep(1);
                  }}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-white/15 p-3.5 text-left font-medium transition-colors hover:border-brand hover:bg-white/5"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg bg-white/10 text-xs font-bold group-hover:bg-brand group-hover:text-brand-ink">
                    {"ABC"[i]}
                  </span>
                  {g}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <form onSubmit={submitName}>
            <p className="text-sm font-semibold text-brand">Question 2 of 3</p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
              Nice. What should we call you?
            </h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Type your name"
              aria-label="Your name"
              maxLength={30}
              className="mt-8 w-full border-b-2 border-white/25 bg-transparent pb-3 text-2xl outline-none placeholder:text-white/30 focus:border-brand"
            />
            <button
              type="submit"
              disabled={!name.trim()}
              className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              OK <IconArrowRight className="size-4" />
            </button>
          </form>
        )}

        {step === 2 && (
          <>
            <p className="text-sm font-semibold text-brand">Question 3 of 3</p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
              {name.trim()}, how does this feel to fill in?
            </h2>
            <div className="mt-8 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} out of 5`}
                  onClick={() => {
                    setRating(n);
                    setStep(3);
                  }}
                  onMouseEnter={() => setRating(n)}
                  onMouseLeave={() => setRating(0)}
                  className={cn(
                    "cursor-pointer transition-transform hover:scale-110",
                    n <= rating ? "text-brand" : "text-white/20",
                  )}
                >
                  <IconStarFilled className="size-10 sm:size-12" />
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <div className="text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand text-brand-ink">
              <IconCheck className="size-7 stroke-[3]" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold">Thanks, {name.trim()}!</h2>
            <p className="mt-2 text-white/60">
              You chose “{goal.toLowerCase()}” and gave {rating} out of 5.
            </p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-white/40">Live demo · nothing is saved</p>
    </div>
  );
}
