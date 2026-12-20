import { MESSAGES } from "./wiki-search.constants";

export const WikiSearchMessage = ({ kind }: { kind: "loading" | "empty" | "error" }) => {
  return (
    <li
      role="status"
      aria-live="polite"
      style="padding:9px 12px;display:flex;align-items:center;gap:10px;font-size:1rem;color:var(--ff-sky-bottom)"
    >
      {kind === "loading" ? (
        <span style="width:14px;height:14px;border:2px solid rgba(0,60,123,.25);border-top-color:var(--ff-navy);border-radius:50%;animation:guesser-spin .7s linear infinite" />
      ) : null}
      {MESSAGES[kind]}
    </li>
  );
};
