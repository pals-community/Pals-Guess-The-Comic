import { ultraState } from "ultra-light-js";

export interface ICrop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface IHint {
  src: string;
  crop?: ICrop;
}

export type WikiId = "dc" | "marvel" | "imagecomics";

export interface IBoard {
  id: string;
  hints: IHint[];
  secret: string;
  wiki: WikiId;
  feedback: boolean;
}

export interface ICreateBoardHintDto {
  file: File;
  crop?: ICrop;
}

export interface ICreateBoardDto {
  hints: ICreateBoardHintDto[];
  secret: string;
  wiki: WikiId;
  feedback?: boolean;
}

export type CoverWikiId = Extract<WikiId, "dc" | "marvel">;

export interface ICoverIssue {
  pageId: number;
  title: string;
  cover: string;
  year: number;
  artist?: string;
  writer?: string;
  wiki: CoverWikiId;
  url: string;
}

export type TUltraGetter<T> = ReturnType<typeof ultraState<T>>[0];

export type TUltraSetter<T> = ReturnType<typeof ultraState<T>>[1];

export type TUltraSubscriber<T> = ReturnType<typeof ultraState<T>>[2];