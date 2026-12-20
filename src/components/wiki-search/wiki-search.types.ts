import type { WikiId } from "../../domain/types";

export interface IWikiSearchOptions {
  getWiki: () => WikiId;
  placeholder: string;
  ariaLabel: string;
  onInput?: (text: string) => void;
  onChoose?: (title: string) => void;
  onEnter?: (text: string) => void;
}

export interface IWikiSearch {
  el: HTMLElement;
  input: () => HTMLInputElement;
  value: () => string;
  setValue: (v: string) => void;
}
