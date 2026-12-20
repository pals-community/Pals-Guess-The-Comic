import { ultraCompState, type IUltraCompStateStateful } from "ultra-light-js";

export interface IConfirmItem {
  label: string;
  value: string;
}

export interface IConfirmOptions {
  title?: string;
  message: string;
  items?: IConfirmItem[];
  itemsLabel?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface IConfirmCTX {
  open: IUltraCompStateStateful<boolean>;
  title: IUltraCompStateStateful<string>;
  message: IUltraCompStateStateful<string>;
  items: IUltraCompStateStateful<IConfirmItem[]>;
  itemsLabel: IUltraCompStateStateful<string>;
  confirmText: IUltraCompStateStateful<string>;
  cancelText: IUltraCompStateStateful<string>;
  show: (options: IConfirmOptions) => void;
  confirm: () => void;
  cancel: () => void;
}

let pending: Pick<IConfirmOptions, "onConfirm" | "onCancel"> | null = null;

const settle = (comp: IConfirmCTX, outcome: "onConfirm" | "onCancel") => {
  const request = pending;

  pending = null;
  comp.open.set(false);
  request?.[outcome]?.();
};

export const CONFIRM_CONTEXT: IConfirmCTX = ultraCompState({
  open: false,
  title: "",
  message: "",
  items: [] as IConfirmItem[],
  itemsLabel: "Details",
  confirmText: "OK",
  cancelText: "",

  show: (comp: IConfirmCTX, options: IConfirmOptions) => {
    if (pending) settle(comp, "onCancel");
    comp.title.set(options.title ?? "");
    comp.message.set(options.message);
    comp.itemsLabel.set(options.itemsLabel ?? "Details");
    comp.items.set(options.items ?? []);
    comp.confirmText.set(options.confirmText ?? "OK");
    comp.cancelText.set(options.cancelText ?? "");
    pending = { onConfirm: options.onConfirm, onCancel: options.onCancel };
    comp.open.set(true);
  },

  confirm: (comp: IConfirmCTX) => {
    settle(comp, "onConfirm");
  },

  cancel: (comp: IConfirmCTX) => {
    settle(comp, "onCancel");
  },
});
