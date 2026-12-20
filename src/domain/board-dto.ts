import { TOTAL_GUESSES } from "./constants";
import { releaseFragments } from "./fragments";
import type { IBoard, ICreateBoardDto } from "./types";

export const WIKIS = ["dc", "marvel", "imagecomics"] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function validateImageFile(
  file: File
): string | null {
  if (!file.type.startsWith("image/")) return `"${file.name}" is not an image.`;
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" is larger than ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`;
  }; return null;
}

export function validateBoardDto(
  dto: ICreateBoardDto
): string[] {
  
  const errors: string[] = [];

  if (dto.hints.length !== TOTAL_GUESSES) {
    errors.push(`Exactly ${TOTAL_GUESSES} images required.`);
  }

  for (const h of dto.hints) {
    const e = validateImageFile(h.file);
    if (e) errors.push(e);
    const c = h.crop;
    if (
      c &&
      !(c.w > 0 && c.h > 0 && c.x >= 0 && c.y >= 0 && c.x + c.w <= 1.0001 && c.y + c.h <= 1.0001)
    ) errors.push("Invalid crop.");
  }

  if (!dto.secret.trim()) errors.push("A secret is required.");
  if (!WIKIS.includes(dto.wiki)) errors.push("Invalid wiki.");

  return errors;

}

export function mapDtoToBoard(
  dto: ICreateBoardDto
): IBoard {

  const errors = validateBoardDto(dto);
  if (errors.length) throw new Error(errors.join(" "));

  return {
    id: crypto.randomUUID(),
    hints: dto.hints.map((h) => {
      return { src: URL.createObjectURL(h.file), crop: h.crop };
    }),
    secret: dto.secret.trim(),
    wiki: dto.wiki,
    feedback: dto.feedback === true,
  };

}

export function revokeBoard(
  board: IBoard
) {
  
  releaseFragments(board);

  board.hints.forEach((h) => {
    return h.src.startsWith("blob:") && URL.revokeObjectURL(h.src);
  });

}
