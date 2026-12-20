import { randomBetween } from "../../domain/utils";

export function laneLayout(index: number) {
  const duration = randomBetween(26, 58);
  const delay = -randomBetween(0, duration);
  const top = randomBetween(-4, 92);
  const rotation = randomBetween(-9, 9);
  const bobDuration = randomBetween(4, 8);
  const bobDelay = -randomBetween(0, bobDuration);

  return {
    direction: index % 2 === 0 ? ("ltr" as const) : ("rtl" as const),
    laneStyle: [`top:${top}%`, `--duration:${duration}s`, `--delay:${delay}s`].join(";"),
    coverStyle: [
      `--rot:${rotation}deg`,
      `--bob-duration:${bobDuration}s`,
      `--bob-delay:${bobDelay}s`,
    ].join(";"),
  };
}
