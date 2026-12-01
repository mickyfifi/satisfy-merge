export default class Rect {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  set left(left) {
    this.x = left;
  }

  set right(right) {
    this.x = right - this.width;
  }

  set top(top) {
    this.y = top;
  }

  set bottom(bottom) {
    this.y = bottom - this.height;
  }

  //topLeft 2 value array
  set topLeft(topLeft) {
    this.left = topLeft[0];
    this.top = topLeft[1];
  }

  //topRight 2 value array
  set topRight(topRight) {
    this.right = topRight[0];
    this.top = topRight[1];
  }

  //bottomLeft 2 value array
  set bottomLeft(bottomLeft) {
    this.left = bottomLeft[0];
    this.bottom = bottomLeft[1];
  }

  //bottomRight 2 value array
  set bottomRight(bottomRight) {
    this.right = bottomRight[0];
    this.bottom = bottomRight[1];
  }

  get left() {
    return this.x;
  }

  get right() {
    return this.x + this.width;
  }

  get top() {
    return this.y;
  }

  get bottom() {
    return this.y + this.height;
  }

  set centerX(centerX) {
    this.x = centerX - this.width / 2;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  set centerY(centerY) {
    this.y = centerY - this.height / 2;
  }

  get centerY() {
    return this.y + this.height / 2;
  }

  //center = array
  set center(center) {
    this.centerX = center[0];
    this.centerY = center[1];
  }

  get center() {
    return [this.centerX, this.centerY];
  }
}
