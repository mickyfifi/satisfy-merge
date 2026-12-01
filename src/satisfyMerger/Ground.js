import { globals, getP5 } from "globals";
import Matter from "matter-js";

export default class Ground {
  constructor(options = {}) {
    this.engine = globals.engine;
    this.options = {
      x: getP5().width / 2,
      y: 900,
      radius: 450,
      thickness: 18,
      segments: 96,
      gapFraction: 0.1,
      ...options,
    };

    const { x, y, radius, thickness, segments, gapFraction } = this.options;
    this.startAngle = Math.PI * (1.5 + gapFraction);
    this.arcAngle = Math.PI * 2 * (1 - gapFraction);
    this.bodies = [];

    for (let i = 0; i < segments; i++) {
      const start = this.startAngle + this.arcAngle * (i / segments);
      const end = this.startAngle + this.arcAngle * ((i + 1) / segments);
      const angle = (start + end) / 2;
      const segmentLength = radius * (end - start);

      this.bodies.push(
        Matter.Bodies.rectangle(
          x + Math.cos(angle) * radius,
          y + Math.sin(angle) * radius,
          segmentLength + 2,
          thickness,
          {
            isStatic: true,
            angle: angle + Math.PI / 2,
            friction: 0.8,
          },
        ),
      );
    }

    Matter.Composite.add(this.engine.world, this.bodies);
  }

  display() {
    const p = getP5();
    const { x, y, radius, thickness } = this.options;

    p.push();
    p.noFill();
    p.stroke(190, 170, 85);
    p.strokeWeight(thickness);
    p.beginShape();

    for (let i = 0; i <= 192; i++) {
      const angle = this.startAngle + this.arcAngle * (i / 192);
      p.vertex(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }

    p.endShape();
    p.pop();
  }
}
