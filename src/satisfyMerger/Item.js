import { globals, getP5 } from "globals";
import Matter from "matter-js";

function getRandomBounceFactor() {
  return 0.65 + Math.random() * 0.15;
}

let bounceFactor = getRandomBounceFactor();

export default class Item {
  static randomizeBounceFactor() {
    bounceFactor = getRandomBounceFactor();
    return bounceFactor;
  }

  constructor(x, y, level = 1, image = null, color = [100, 180, 255], imageMode = "crop") {
    this.level = level;
    this.r = 45 + (level - 1) * 20;
    this.image = image;
    this.color = color;
    this.imageMode = imageMode === "fit" ? "fit" : "crop";

    this.body = Matter.Bodies.circle(x, y, this.r, {
      restitution: bounceFactor,
      friction: 0.08,
      frictionAir: 0.001
    });

    Matter.Composite.add(globals.engine.world, this.body);
  }

  display() {
    const p = getP5();
    const x = this.body.position.x;
    const y = this.body.position.y;

    p.push();

    if (this.image) {
      p.fill(this.color);
      p.noStroke();
      p.circle(x, y, this.r * 2);

      const context = p.drawingContext;
      context.save();
      context.beginPath();
      context.arc(x, y, this.r, 0, Math.PI * 2);
      context.clip();
      const diameter = this.r * 2;
      const imageScale = this.imageMode === "crop"
        ? Math.max(diameter / this.image.width, diameter / this.image.height)
        : diameter / Math.hypot(this.image.width, this.image.height);
      const imageWidth = this.image.width * imageScale;
      const imageHeight = this.image.height * imageScale;
      p.image(
        this.image,
        x - imageWidth / 2,
        y - imageHeight / 2,
        imageWidth,
        imageHeight
      );
      context.restore();

      p.noFill();
      p.stroke(this.color);
    } else {
      p.fill(this.color);
      p.stroke(0);
    }
    p.strokeWeight(2);

    p.circle(x, y, this.r * 2);

    p.pop();
  }
}


