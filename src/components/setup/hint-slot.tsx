import { UltraActivity, ultraState, ultraStyles } from "ultra-light-js";
import { validateImageFile } from "../../domain/board-dto";
import { Button } from "../../components/button/button";
import type { ISlot } from "../../pages/setup-page.types";
import { createPreviewUrl } from "../../domain/preview";
import { cropBetween, isTinyCrop, toStagePoint } from "../../pages/setup-page.logic";

const styles = ultraStyles(`
  .slot {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 10px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: var(--radius);
  }
  .thumb {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    font-family: var(--display-face);
    font-size: 1.6rem;
    color: rgba(255, 255, 255, 0.5);
    background: rgba(0, 0, 0, 0.35) center / cover no-repeat;
    border: 2px dashed rgba(255, 255, 255, 0.35);
    border-radius: var(--radius);
  }
  .slotInfo {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1 1 auto;
    min-width: 0;
  }
  .slotLabel {
    font-size: .9rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .slotActions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .stage {
    position: relative;
    width: fit-content;
    max-width: 100%;
    margin: 0 auto;
    cursor: crosshair;
    touch-action: none;
    user-select: none;
    border: 2px solid #fff;
    border-radius: var(--radius);
    overflow: hidden;
    background: #000;
  }
  .img {
    display: block;
    max-width: 100%;
    max-height: 65vh;
    pointer-events: none;
  }
  .modal {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.75);
  }
  .modalBox {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-width: 100%;
    max-height: 100%;
    padding: 14px;
    background: var(--ff-navy);
    border: 2px solid #fff;
    border-radius: var(--radius);
    color: #fff;
  }
  .modalActions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }
  .rect {
    position: absolute;
    border: 2px solid var(--ff-gold);
    box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.55);
    pointer-events: none;
  }
`);

interface IHintSlotProps {
  index: number;
  slot: ISlot;
  onChange: () => void;
  onError: (message: string) => void;
  onRender: (render: () => void) => void;
}

export function HintSlot({ index, slot, onChange, onError, onRender }: IHintSlotProps) {
  const [isOpen, setOpen, subscribeOpen] = ultraState(false);
  let disposed = false;

  const $thumb = (
    <div aria-hidden="true" className={styles.thumb}>
      {index + 1}
    </div>
  );

  const $label = <span className={styles.slotLabel}>Hint {index + 1}: no image</span>;
  const $img = (<img alt="" draggable="false" className={styles.img} />) as HTMLImageElement;
  const $rect = <div className={styles.rect} />;

  const $cropBtn = (
    <Button
      label="Crop"
      size="sm"
      onClick={() => {
        return setOpen(true);
      }}
    />
  );

  const drawRect = () => {
    const c = slot.crop;

    $rect.hidden = !c;
    if (!c) return;

    Object.assign($rect.style, {
      left: `${c.x * 100}%`,
      top: `${c.y * 100}%`,
      width: `${c.w * 100}%`,
      height: `${c.h * 100}%`,
    });
  };

  const renderSlot = () => {
    const { file, url } = slot;

    if (url && $img.src !== url) $img.src = url;
    $thumb.style.backgroundImage = url ? `url("${url}")` : "";
    $thumb.style.borderStyle = file ? "solid" : "";
    $thumb.textContent = file ? "" : String(index + 1);
    $cropBtn.hidden = !file;
    $label.textContent = file ? file.name : `Hint ${index + 1}: no image`;
    drawRect();
  };

  onRender(renderSlot);

  const setFile = (file: File | undefined) => {
    if (!file) return;
    const err = validateImageFile(file);

    if (err) {
      onError(err);

      return;
    }

    if (slot.url) URL.revokeObjectURL(slot.url);
    slot.file = file;
    slot.url = undefined;
    slot.crop = undefined;
    onChange();
    setOpen(true);

    createPreviewUrl(file).then(
      (url) => {
        if (slot.file !== file || disposed) return URL.revokeObjectURL(url);
        slot.url = url;
        renderSlot();
      },
      () => {
        return onError(`Couldn't preview "${file.name}".`);
      },
    );
  };

  const $fileInput = (
    <input
      type="file"
      accept="image/*"
      hidden
      onChange={(e) => {
        const $chosen = e.currentTarget;

        setFile($chosen.files?.[0]);
        $chosen.value = "";
      }}
    />
  ) as HTMLInputElement;

  const onPointerDown = (e: PointerEvent) => {
    const $stage = e.currentTarget as HTMLElement;
    const box = $stage.getBoundingClientRect();
    const start = toStagePoint(e, box);

    $stage.setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent) => {
      slot.crop = cropBetween(start, toStagePoint(ev, box));
      drawRect();
    };

    const up = () => {
      $stage.removeEventListener("pointermove", move);
      $stage.removeEventListener("pointerup", up);
      $stage.removeEventListener("pointercancel", up);
      if (slot.crop && isTinyCrop(slot.crop)) slot.crop = undefined;
      onChange();
    };

    $stage.addEventListener("pointermove", move);
    $stage.addEventListener("pointerup", up);
    $stage.addEventListener("pointercancel", up);
  };

  return (
    <div
      className={styles.slot}
      cleanup={[
        () => {
          disposed = true;
          if (slot.url) URL.revokeObjectURL(slot.url);
        },
      ]}
      onMount={[renderSlot]}
    >
      {$thumb}
      <div className={styles.slotInfo}>
        {$label}
        <div className={styles.slotActions}>
          <Button
            label="Choose image"
            size="sm"
            onClick={() => {
              return $fileInput.click();
            }}
          />
          {$cropBtn}
          {$fileInput}
        </div>
      </div>
      <UltraActivity
        component={
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Crop image"
            className={styles.modal}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          />
        }
        mode={{ state: isOpen, subscriber: subscribeOpen }}
        type="display"
      >
        <div className={styles.modalBox}>
          <div className={styles.stage} onPointerdown={onPointerDown}>
            {$img}
            {$rect}
          </div>
          <div className={styles.modalActions}>
            <Button
              label="Clear"
              size="sm"
              onClick={() => {
                slot.crop = undefined;
                onChange();
              }}
            />
            <Button
              label="Done"
              size="sm"
              onClick={() => {
                return setOpen(false);
              }}
            />
          </div>
        </div>
      </UltraActivity>
    </div>
  );
}
