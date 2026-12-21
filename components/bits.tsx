import { fmt } from "@/lib/data";

export function KMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="185 150 250 300" fill="none" stroke="currentColor" strokeWidth="17" strokeMiterlimit="8" aria-hidden="true">
      <path className="k" d="M210 160V306L404 158" />
      <path className="k" d="M210 438V376L390 239" />
      <path className="k" d="M306 303L417 438" />
    </svg>
  );
}

const PATHS = {
  phone: "M6 3h3.5l1.7 4.6-2.3 1.7a12 12 0 0 0 5.8 5.8l1.7-2.3L21 14.500V18a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z",
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16m-7-7 7 7 7-7",
  pause: "M8 5v14M16 5v14",
  play: "M7 4.500v15L19 12Z",
  map: "M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  chat: "M4 5h16v11H10l-5 4v-4H4Z",
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Rolling digits. Keys count from the right so units stay units when the length changes. */
export function Odometer({ value, unit = "€" }: { value: number; unit?: string }) {
  const chars = fmt(value).split("");
  return (
    <>
      <span className="odo num" aria-hidden="true">
        {chars.map((c, i) => {
          const key = chars.length - i;
          return c === "." ? (
            <span key={`s${key}`}>.</span>
          ) : (
            <span className="odo-d" key={key}>
              <span style={{ transform: `translateY(${-Number(c)}em)` }}>
                {Array.from({ length: 10 }, (_, d) => <i key={d}>{d}</i>)}
              </span>
            </span>
          );
        })}
      </span>
      <span aria-hidden="true">{unit}</span>
      <span className="sr">{fmt(value)} {unit}</span>
    </>
  );
}
