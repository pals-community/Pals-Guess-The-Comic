import { ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import { searchTitles } from "../../services/wiki.service";
import { DEBOUNCE_MS, MIN_CHARS, MAX_RESULTS } from "./wiki-search.constants";
import type { IWikiSearch, IWikiSearchOptions } from "./wiki-search.types";
import {
  IDLE,
  transition,
  type SearchEffect,
  type SearchEvent,
  type SearchState,
} from "./wiki-search.machine";
import { WikiSearchMessage } from "./wiki-search-message";

export const searchStyles = ultraStyles(`
  .field {
    position: relative;
    width: 100%;
  }
  .list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    z-index: 10;
    margin: 0;
    padding: 4px 0;
    list-style: none;
    max-height: 260px;
    overflow-y: auto;
    background: var(--ff-panel-blue);
    color: var(--ff-navy);
    text-shadow: none;
    border: 1px solid #000;
    border-radius: var(--radius);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
  }
  .input {
    width: 100%;
    height: 50px;
    padding: 0 14px;
    font-size: 1.05rem;
    color: var(--ff-navy);
    text-shadow: none;
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
    box-shadow: inset 0 1px 12px 1px rgba(0, 0, 0, 0.35);
    user-select: text;
  }
`);

export function WikiSearch(opts: IWikiSearchOptions): IWikiSearch {
  let search = "";
  let state: SearchState = IDLE;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let renderedItems: string[] | null = null;
  let nextId = 0;

  const nextReq = () => {
    return ++nextId;
  };

  const option = (title: string, index: number) => {
    return (
      <li
        role="option"
        style="padding:9px 12px;cursor:pointer;font-size:1rem"
        onMousedown={(e) => {
          e.preventDefault();
          choose(title);
        }}
        onMouseenter={() => {
          return dispatch({ type: "hover", index });
        }}
      >
        {title}
      </li>
    );
  };

  const highlight = (active: number) => {
    [...$list.children].forEach((li, idx) => {
      const on = idx === active;

      (li as HTMLElement).style.background = on ? "rgba(0,60,123,.18)" : "transparent";
      li.setAttribute("aria-selected", String(on));
      if (on) (li as HTMLElement).scrollIntoView({ block: "nearest" });
    });
  };

  const choose = (title: string) => {
    search = title;
    $input.value = title;
    dispatch({ type: "close" });
    $input.focus();
    opts.onChoose?.(title);
  };

  const render = (s: SearchState) => {
    $list.hidden = s.kind === "idle";
    $input.setAttribute("aria-expanded", String(s.kind !== "idle"));

    if (s.kind === "results") {
      if (renderedItems !== s.items) {
        renderedItems = s.items;
        ultraReplaceChildren($list, ...s.items.map(option));
      }

      highlight(s.active);

      return;
    }

    renderedItems = null;
    if (s.kind === "idle") ultraReplaceChildren($list);
    else ultraReplaceChildren($list, <WikiSearchMessage kind={s.kind} />);
  };

  const run = (fx: SearchEffect) => {
    switch (fx.type) {
      case "cancelTimer":
        clearTimeout(timer);
        break;
      case "startTimer":
        timer = setTimeout(() => {
          return dispatch({ type: "debounced" });
        }, DEBOUNCE_MS);

        break;
      case "fetch":
        searchTitles(opts.getWiki(), fx.query).then(
          (all) => {
            return dispatch({
              type: "resolved",
              req: fx.req,
              titles: [...new Set(all.filter(Boolean))].slice(0, MAX_RESULTS),
            });
          },
          () => {
            return dispatch({ type: "rejected", req: fx.req });
          },
        );

        break;
    }
  };

  const dispatch = (event: SearchEvent) => {
    const [next, effects] = transition(state, event, nextReq);
    const changed = next !== state;

    state = next;
    effects.forEach(run);
    if (changed) render(state);
  };

  const $input = (
    <input
      type="text"
      className={searchStyles.input}
      placeholder={opts.placeholder}
      aria-label={opts.ariaLabel}
      aria-autocomplete="list"
      aria-expanded="false"
      role="combobox"
      autocomplete="off"
      onInput={() => {
        search = $input.value;
        opts.onInput?.(search);
        dispatch({ type: "input", text: search, minChars: MIN_CHARS });
      }}
      onBlur={() => {
        return dispatch({ type: "close" });
      }}
      onKeydown={(e) => {
        const key = e.key;

        if (key === "ArrowDown" && state.kind === "results") {
          e.preventDefault();
          dispatch({ type: "move", delta: 1 });
        } else if (key === "ArrowUp" && state.kind === "results") {
          e.preventDefault();
          dispatch({ type: "move", delta: -1 });
        } else if (key === "Escape") {
          dispatch({ type: "close" });
        } else if (key === "Enter") {
          if (state.kind === "results" && state.active >= 0) {
            choose(state.items[state.active]);
          } else {
            dispatch({ type: "close" });
            opts.onEnter?.(search);
          }
        }
      }}
    />
  ) as HTMLInputElement;

  const $list = <ul hidden className={searchStyles.list} role="listbox" />;

  const $field = (
    <div
      className={searchStyles.field}
      cleanup={[
        () => {
          return clearTimeout(timer);
        },
      ]}
    >
      {$input}
      {$list}
    </div>
  );

  return {
    el: $field,
    input: () => {
      return $input;
    },
    value: () => {
      return search;
    },
    setValue: (v) => {
      search = v;
      $input.value = v;
      dispatch({ type: "close" });
    },
  };
}
