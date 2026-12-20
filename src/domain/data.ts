import { IBoard } from "./types";

export const BOARDS: IBoard[] = [
  {
    id: "panel_1",
    hints: [
      { src: "/1.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
      { src: "/2.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
      { src: "/3.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
      { src: "/4.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
      { src: "/5.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
      { src: "/6.webp", crop: { x: 0.1, y: 0.1, w: 0.5, h: 0.3 } },
    ],
    secret: "Absolute Martian Manhunter Vol 1 7",
    wiki: "dc",
    feedback: false,
  },
];
