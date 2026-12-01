import Rect from "./Rect.js";
import FixedPosition from "./FixedPosition.js";
import { getP5, globals } from "globals";

// constructor and set font must be used on setup
// all methods except constructor and set font must be used on preDraw function

// Update position everytime you change rect or put it in draw()

export default class TextSpan {
  #computedStyle;

  constructor(text, x, y, fontSizePx = 30) {
    const p = getP5();

    if (!p) {
      throw new Error("TextSpan: p5 instance has not been initialized");
    }

    this.element = p.createSpan(text);
    this.element.position(x, y);

    this.#computedStyle =
      window.getComputedStyle(this.element.elt);

    // for positioning
    this.rect = new Rect(
      x,
      y,
      this.width,
      this.height
    );

    this.fixedPos = new FixedPosition(0, 0);

    this.fontSizePx = fontSizePx;

    this.element.style(
      "pointerEvents",
      "none"
    );

    this.id = "";
  }

  set id(id) {

    if (id.trim().length === 0) {
      this.element.elt.removeAttribute("id");
      return;
    }

    if (document.querySelector("#" + id)) {
      throw new Error("TextSpan: Id duplication");
    }

    this.element.id(id);
  }

  setId(id) {
    this.id = id;
  }

  get id() {
    return this.element.elt.id;
  }

  show() {
    this.element.show();
  }

  hide() {
    this.element.hide();
  }

  get isVisible() {
    return !(
      this.element.elt.style.display === "none"
    );
  }

  setFixedPos(
    x,
    y,
    Alignment = FixedPosition.ALIGN.CENTER
  ) {

    this.fixedPos =
      new FixedPosition(
        x,
        y,
        Alignment
      );

    this.fixedPos.enable();

    this.#updateRect();

    this.updatePosition();
  }

  #updateRect() {

    this.rect = this.sizedRect;

    if (this.fixedPos.isEnabled) {

      this.rect =
        this.fixedPos.getTransformedRect(
          this.rect
        );

      this.updatePosition();
    }
  }

  set text(text) {

    this.element.html(text);

    this.#updateRect();
  }

  get text() {
    return this.element.elt.innerHTML;
  }

  set fontSize(fontSize) {

    this.element.style(
      "font-size",
      fontSize
    );

    this.#updateRect();
  }

  set fontSizePx(fontSize) {
    this.fontSize = fontSize + "px";
  }

  get fontSize() {
    return this.#computedStyle.fontSize;
  }

  // after set needs predraw
  // font = string
  set font(font) {
    this.updateFont(font);
  }

  async updateFont(font) {

    this.element.style(
      "font-family",
      font
    );

    await document.fonts.ready;

    this.#updateRect();
  }

  get font() {
    return this.#computedStyle.fontFamily;
  }

  // css color value
  set color(color) {

    this.element.style(
      "color",
      color
    );
  }

  get color() {
    return this.#computedStyle.color;
  }

  set bgColor(bgColor) {

    this.element.style(
      "background-color",
      bgColor
    );
  }

  get bgColor() {
    return this.#computedStyle.backgroundColor;
  }

  get width() {

    const widthFloat =
      parseFloat(
        this.#computedStyle.width
      );

    return Math.floor(widthFloat);
  }

  get height() {

    const heightFloat =
      parseFloat(
        this.#computedStyle.height
      );

    return Math.floor(heightFloat);
  }

  get sizedRect() {

    return new Rect(
      this.rect.x,
      this.rect.y,
      this.width,
      this.height
    );
  }

  updatePosition() {

    this.element.position(
      this.rect.x,
      this.rect.y
    );
  }
}