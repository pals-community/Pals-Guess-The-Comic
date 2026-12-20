import { UltraActivity, ultraReplaceChildren } from "ultra-light-js";
import { CONFIRM_CONTEXT } from "../../store/confirm.store";
import { Button } from "../button/button";
import styles from "./confirm-modal.module.css";
import { bound } from "../../ui/bound";

export function ConfirmModal() {
  
  const $summary = <summary>{CONFIRM_CONTEXT.itemsLabel.get}</summary>;
  const $itemList = <ul />;

  const paintItems = ($el: HTMLElement) => {
    const items = CONFIRM_CONTEXT.items.get();

    $el.style.display = items.length ? "" : "none";
    ($el as HTMLDetailsElement).open = false;

    ultraReplaceChildren(
      $itemList,
      ...items.map(({ label, value }) => {
        return (
          <li>
            <span className={styles.itemLabel}>{label}</span>
            <span className={styles.itemValue}>{value}</span>
          </li>
        );
      }),
    );
  };

  const onEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && CONFIRM_CONTEXT.open.get()) CONFIRM_CONTEXT.cancel();
  };

  const listenEscape = () => {
    document.addEventListener("keydown", onEscape);

    return () => {
      return document.removeEventListener("keydown", onEscape);
    };
  };

  return (
    <UltraActivity
      component={
        <div
          role="dialog"
          aria-modal="true"
          className={styles.backdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) CONFIRM_CONTEXT.cancel();
          }}
          onMount={[listenEscape]}
        />
      }
      mode={{
        state: () => {
          return CONFIRM_CONTEXT.open.get();
        },
        subscriber: CONFIRM_CONTEXT.open.subscribe,
      }}
      type="display"
    >
      <div className={styles.panel}>
        
        <h2
          className={styles.title}
          style={bound(() => {
            return CONFIRM_CONTEXT.title.get() ? "" : "display:none";
          })}
        >
          {CONFIRM_CONTEXT.title.get}
        </h2>
        
        <p className={styles.message}>{CONFIRM_CONTEXT.message.get}</p>
        
        <details
          className={styles.items}
          onMount={[paintItems]}
          trigger={[{ subscriber: CONFIRM_CONTEXT.items.subscribe, triggerFunction: paintItems }]}
        >
          {$summary}
          {$itemList}
        </details>

        <div className={styles.actions}>
          
          <UltraActivity
            component={
              <Button
                label={CONFIRM_CONTEXT.cancelText.get}
                size="lg"
                grow
                onClick={() => {
                  return CONFIRM_CONTEXT.cancel();
                }}
              />
            }
            mode={{
              state: () => {
                return Boolean(CONFIRM_CONTEXT.cancelText.get());
              },
              subscriber: CONFIRM_CONTEXT.cancelText.subscribe,
            }}
          />

          <Button
            label={CONFIRM_CONTEXT.confirmText.get}
            size="lg"
            grow
            onClick={() => {
              return CONFIRM_CONTEXT.confirm();
            }}
          />

        </div>

      </div>

    </UltraActivity>
    
  );
  
}
