import { FPS, HEIGHT, SAFE, SAFE_BOX, WIDTH } from "../../../layout";

export const VERTICAL_WIDTH = WIDTH;
export const VERTICAL_HEIGHT = HEIGHT;
export const VERTICAL_FPS = FPS;
export const VERTICAL_SAFE = SAFE;
export const VERTICAL_SAFE_BOX = SAFE_BOX;

export const VERTICAL_BANDS = {
  headerTop: 0,
  headerHeight: 300,
  mediaTop: 320,
  mediaHeight: 540,
  infoTop: 880,
  infoHeight: 270,
  captionBottom: SAFE.bottom,
} as const;

export const MEDIA_BOX = {
  x: 30,
  y: VERTICAL_BANDS.mediaTop,
  width: SAFE_BOX.width - 60,
  height: VERTICAL_BANDS.mediaHeight,
} as const;

export const CONTENT_BOX = {
  x: 0,
  width: SAFE_BOX.width,
} as const;
