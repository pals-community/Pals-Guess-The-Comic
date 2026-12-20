declare module "drift-zoom" {

  export interface DriftOptions {
    namespace?: string;
    showWhitespaceAtEdges?: boolean;
    containInline?: boolean;
    inlineOffsetX?: number;
    inlineOffsetY?: number;
    inlineContainer?: HTMLElement;
    sourceAttribute?: string;
    zoomFactor?: number;
    paneContainer?: HTMLElement;
    inlinePane?: boolean | number;
    handleTouch?: boolean;
    onShow?: () => void;
    onHide?: () => void;
    hoverDelay?: number;
    touchDelay?: number;
    hoverBoundingBox?: boolean;
    touchBoundingBox?: boolean;
    injectBaseStyles?: boolean;
  }

  export default class Drift {
    zoomPane: { el: HTMLElement; imgEl: HTMLImageElement; isShowing: boolean };
    constructor(trigger: HTMLElement, options?: DriftOptions);
    setZoomImageURL(url: string): void;
    disable(): void;
    enable(): void;
    destroy(): void;
  }
  
}
