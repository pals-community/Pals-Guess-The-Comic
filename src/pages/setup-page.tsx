import { ultraStyles } from "ultra-light-js";
import { TOTAL_GUESSES, WIKI_LABELS } from "../domain/constants";
import { BOARDS } from "../domain/data";
import { mapDtoToBoard, validateBoardDto, WIKIS } from "../domain/board-dto";
import { Button, setButtonDisabled } from "../components/button/button";
import { Checkbox } from "../components/checkbox";
import { GAME_STORE } from "../store/game.store";
import type { ICreateBoardDto, WikiId } from "../domain/types";
import { WikiSearch } from "../components/wiki-search/wiki-search";
import type { ISlot } from "./setup-page.types";
import { navigateTo } from "../services/navigate";
import { HintSlot } from "../components/setup/hint-slot";

const styles = ultraStyles(`

  .root {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
  }
  
  .panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: var(--radius);
    box-shadow: inset 0 1px 8px rgba(0, 0, 0, 0.4);
    color: #fff;
  }
  
  .heading {
    margin: 0;
    font-family: var(--display-face);
    font-size: 1.2rem;
    letter-spacing: .06em;
    text-transform: uppercase;
  }
  
  .note {
    margin: 0;
    font-size: .9rem;
    color: rgba(255, 255, 255, 0.75);
  }
  
  .error {
    margin: 0;
    font-size: .9rem;
    color: var(--ff-red-hi);
    min-height: 1.2em;
  }
  
  .slots {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .select {
    height: 50px;
    padding: 0 14px;
    font-size: 1.05rem;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
  }

`);

export function SetupPage() {
  
  if (GAME_STORE.board.get()) GAME_STORE.newGame();

  const slots: ISlot[] = Array.from({ length: TOTAL_GUESSES }, () => {
    return {};
  });

  let wikiId: WikiId = "dc";
  let secret = "";
  let feedback = false;
  const $error = <p role="alert" className={styles.error} />;
  const slotRenderers: Array<() => void> = [];

  const buildDto = (): ICreateBoardDto | null => {
    if (
      slots.some((s) => {
        return !s.file;
      })
    )
      return null;

    return {
      hints: slots.map((s) => {
        return { file: s.file!, crop: s.crop };
      }),
      secret,
      wiki: wikiId,
      feedback,
    };
  };

  const render = () => {
    slotRenderers.forEach((r) => {
      return r();
    });
    const dto = buildDto();
    setButtonDisabled($startButton, !dto || validateBoardDto(dto).length > 0);
  };

  const showError = (msg: string) => {
    $error.textContent = msg;
  };

  const mutate = () => {
    showError("");
    render();
  };

  const onWikiChange = (id: WikiId) => {
    wikiId = id;
    secret = "";
    secretSearch.setValue("");
    mutate();
  };

  const start = () => {
    const dto = buildDto();
    if (!dto) return;
    try {
      GAME_STORE.startBoard(mapDtoToBoard(dto));
    } catch (e) {
      showError((e as Error).message);
    }
  };

  const secretSearch = WikiSearch({
    getWiki: () => {
      return wikiId;
    },
    placeholder: "Search the wiki for the secret comic...",
    ariaLabel: "Secret comic",
    onInput: () => {
      secret = "";
      mutate();
    },
    onChoose: (title) => {
      secret = title;
      mutate();
    },
  });

  const paintStart = () => {
    render();
  };

  const $startButton = (
    <Button label="Start" size="lg" fullWidth onClick={start} onMount={[paintStart]} />
  );

  return (
    <div className={["setup-screen", styles.root]}>
      
      <section className={["setup-hints", styles.panel]}>
        
        <h2 className={styles.heading}>1. Hint images</h2>
        
        <div className={["setup-slots", styles.slots]}>
          {slots.map((slot, index) => {
            return (
              <HintSlot
                index={index}
                slot={slot}
                onChange={mutate}
                onError={showError}
                onRender={(renderSlot) => {
                  slotRenderers[index] = renderSlot;
                }}
              />
            );
          })}
        </div>

      </section>

      <section className={styles.panel}>
        
        <h2 className={styles.heading}>2. Secret</h2>
        
        <select
          aria-label="Wiki"
          className={styles.select}
          onChange={(e) => {
            return onWikiChange(e.currentTarget.value as WikiId);
          }}
        >
          {WIKIS.map((w) => {
            return <option value={w}>{WIKI_LABELS[w]}</option>;
          })}
        </select>

        {secretSearch.el}
        
        <Checkbox
          label="Show Feedback"
          checked={feedback}
          onChange={(on) => {
            feedback = on;
          }}
        />

      </section>

      {$error}
      
      {$startButton}
      
      <Button
        label="Play demo"
        size="lg"
        fullWidth
        onClick={() => {
          GAME_STORE.startBoard(BOARDS[0]);
          navigateTo("/play");
        }}
      />

    </div>

  );
}
