const TYPES = [
  "Short text",
  "Long text",
  "Number",
  "Email",
  "Phone",
  "Website",
  "Date",
  "Time",
  "Yes / No",
  "Password",
  "Dropdown",
  "Single choice",
  "Multiple choice",
  "Star rating",
];

/** Yellow ticker of the 14 question types. Pauses on hover. */
export function FieldMarquee() {
  return (
    <div className="overflow-hidden bg-brand py-4 text-brand-ink" aria-label="14 question types">
      <div className="marquee flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
            {TYPES.map((t) => (
              <li key={t} className="flex items-center whitespace-nowrap text-lg font-semibold">
                {t}
                <span className="mx-6 size-2 rounded-full bg-brand-ink" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
