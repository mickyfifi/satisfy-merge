import { globals, getP5 } from "globals";
import Matter from "matter-js";

export default class Rectangle {
  constructor(options = {}) {
    this.engine = globals.engine;

    this.options = {
      x: getP5().width / 2,
      y: getP5().height * 0.72,
      width: getP5().width * 0.72,
      height: getP5().height * 0.22,
      thickness: 18,
      color: [190, 170, 85],
      ...options,
    };

    const { x, y, width, height, thickness } = this.options;
    const left = x - width / 2;
    const right = x + width / 2;
    const top = y - height / 2;
    const bottom = y + height / 2;

    this.bodies = [
      Matter.Bodies.rectangle(left, y, thickness, height, {
        isStatic: true,
        friction: 0.8,
      }),
      Matter.Bodies.rectangle(right, y, thickness, height, {
        isStatic: true,
        friction: 0.8,
      }),
      Matter.Bodies.rectangle(x, bottom, width, thickness, {
        isStatic: true,
        friction: 0.8,
      }),
    ];

    Matter.Composite.add(this.engine.world, this.bodies);
  }

  display() {
    const p = getP5();
    const { x, y, width, height, thickness, color } = this.options;
    const left = x - width / 2;
    const right = x + width / 2;
    const top = y - height / 2;
    const bottom = y + height / 2;

    p.push();
    p.noFill();
    p.stroke(color);
    p.strokeWeight(thickness);

    p.line(left, top, left, bottom);
    p.line(left, bottom, right, bottom);
    p.line(right, bottom, right, top);

    p.pop();
  }
}
