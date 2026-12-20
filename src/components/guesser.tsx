import { ultraStyles } from "ultra-light-js";
import { GAME_STORE, activeBoard, isOver } from "../store/game.store";
import { normalize } from "../domain/title-feedback";
import { Button } from "./button/button";
import { WikiSearch } from "./wiki-search/wiki-search";

export const styles = ultraStyles(`
  .guesserWrapper {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }
`);

export function Guesser({ keepInput = false }: { keepInput?: boolean }) {
  const submit = () => {
    const text = search.value();

    if (!text.trim()) {
      search.input().focus();

      return;
    }

    const repeated =
      keepInput &&
      GAME_STORE.history.get().some((h) => {
        return normalize(h.text) === normalize(text);
      });

    const ok = !repeated && GAME_STORE.submit(text);

    if (!keepInput) search.setValue("");

    if (!ok && GAME_STORE.status.get() === "playing") {
      $wrapper.classList.remove("shake");
      void $wrapper.offsetWidth;
      $wrapper.classList.add("shake");
      search.input().focus();
    }
  };

  const search = WikiSearch({
    getWiki: () => {
      return activeBoard().wiki;
    },
    placeholder: "Search for a Comic...",
    ariaLabel: "Comic title",
    onEnter: submit,
  });

  const $submit = (
    <Button label="Submit" size="lg" fullWidth onClick={submit} />
  ) as HTMLButtonElement;

  const paintDisabled = ($w: HTMLElement) => {
    const over = isOver();

    search.input().disabled = over;
    $submit.disabled = over;
    $w.style.opacity = over ? ".5" : "1";
    if (over) search.setValue(search.value());
  };

  const $wrapper = (
    <div
      className={styles.guesserWrapper}
      trigger={[{ subscriber: GAME_STORE.status.subscribe, triggerFunction: paintDisabled }]}
      onMount={[paintDisabled]}
    >
      {search.el}
      {$submit}
    </div>
  );

  return $wrapper;
}
