import { wiki } from "better-wiki";
import type { WikiId } from "../../domain/types";
import { FANDOM_HOSTS } from "./constants";

export const proxyUrl = (id: WikiId) => {
  return `${location.origin}/wiki/${id}`;
};

export const directUrl = (id: WikiId) => {
  return `https://${FANDOM_HOSTS[id]}`;
};

export const dcClient = (url: string, retries?: number) => {
  return wiki({ plugin: "dc-fandom", url, ...(retries === undefined ? {} : { retries }) });
};

export const marvelClient = (url: string, retries?: number) => {
  return wiki({ plugin: "marvel-fandom", url, ...(retries === undefined ? {} : { retries }) });
};

export const imageComicsClient = (url: string, retries?: number) => {
  return wiki(url, retries === undefined ? {} : { retries });
};
