import Rect from "./Rect.js";

export default class FixedPosition {
  static ALIGN = Object.freeze({
    TOPLEFT: 0,
    TOPRIGHT: 1,
    BOTTOMLEFT: 2,
    BOTTOMRIGHT: 3,
    CENTER: 4,
  });

  isEnabled;

  constructor(x, y, alignment = FixedPosition.ALIGN.CENTER) {
    this.x = x;
    this.y = y;
    this.alignment = alignment;
    this.isEnabled = false;
  }

  enable() {
    this.isEnabled = true;
  }

  disable() {
    this.isEnabled = false;
  }

  //rect = Rect Class
  getTransformedRect(rect) {
    if (!this.isEnabled) {
      return rect;
    }

    switch (this.alignment) {
      case FixedPosition.ALIGN.TOPLEFT:
        rect.topLeft = this.posArray;
        break;
      case FixedPosition.ALIGN.TOPRIGHT:
        rect.topRight = this.posArray;
        break;
      case FixedPosition.ALIGN.BOTTOMLEFT:
        rect.bottomLeft = this.posArray;
        break;
      case FixedPosition.ALIGN.BOTTOMRIGHT:
        rect.bottomRight = this.posArray;
        break;
      case FixedPosition.ALIGN.CENTER:
        rect.center = this.posArray;
        break;
    }

    return rect;
  }

  get posArray() {
    return [this.x, this.y];
  }
}
