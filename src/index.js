import './styles.css';
import p5 from "p5";
import Matter from "matter-js";
import { globals } from "globals";
import FixedPosition from "toolkit/elements/FixedPosition.js";
import TextSpan from "toolkit/elements/TextSpan.js";
import { getRectOfCanvas, getRandomInt } from "toolkit/system/Helper.js";
import Ground from "./satisfyMerger/Ground.js";
import Item from "./satisfyMerger/Item.js";
import AssetManager from "toolkit/system/AssetManager.js";
import { getAssetManager } from './globals.js';
import { createOptionsDiv, loadAssets } from './options.js';

// Keep p5 from treating bundled library symbols as sketch declarations.
p5.disableSketchChecker = true;

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;

let canvas, rectCanvas, stage;
let engine, ground;
let items = [];
let pendingMerges = [];
let scaleFactor = 1;

function showInputPopup({ title, value = "", placeholder = "" }) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.className = "input-popup-overlay";
    overlay.innerHTML = `
      <form class="input-popup" role="dialog" aria-modal="true" aria-labelledby="input-popup-title">
        <h2 id="input-popup-title"></h2>
        <input class="input-popup-field" type="text" />
        <div class="input-popup-actions">
          <button class="input-popup-cancel" type="button">Cancel</button>
          <button class="input-popup-submit" type="submit">Save</button>
        </div>
      </form>
    `;

    const form = overlay.querySelector("form");
    const heading = overlay.querySelector("h2");
    const input = overlay.querySelector("input");
    heading.textContent = title;
    input.value = value;
    input.placeholder = placeholder;

    const finish = (result) => {
      document.removeEventListener("keydown", onKeyDown);
      overlay.remove();
      resolve(result);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") finish(null);
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      finish(input.value);
    });
    overlay.querySelector(".input-popup-cancel").addEventListener("click", () => finish(null));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) finish(null);
    });
    document.addEventListener("keydown", onKeyDown);
    document.body.appendChild(overlay);
    input.focus();
    input.select();
  });
}

// localStorage.setItem("levels", JSON.stringify({
//   "2": {
//     "level": 2,
//     "audio": "C:\\Users\\mickyfifi\\Music\\punch.wav",
//   }
// }));


const sketch = (p) => {
  const rainInterval = 500;
  let isRaining = false;
  let rainElapsed = 0;
  let currentMergeAudio = null;
  let currentMergeAudioLevel = 0;
  let slowMoUntil = 0;

  function playMergeAudio(level, audioPath, assetManager) {
    const higherLevelAudioIsPlaying = currentMergeAudio
      && !currentMergeAudio.paused
      && !currentMergeAudio.ended
      && currentMergeAudioLevel > level;

    if (higherLevelAudioIsPlaying) return;

    if (currentMergeAudio) {
      currentMergeAudio.pause();
      currentMergeAudio.currentTime = 0;
      currentMergeAudio = null;
      currentMergeAudioLevel = 0;
    }

    if (audioPath && assetManager.hasAudio(audioPath)) {
      currentMergeAudio = assetManager.getAudio(audioPath);
      currentMergeAudioLevel = level;
      currentMergeAudio.play().catch((error) => {
        console.warn("Could not play level audio", error);
      });
    }
  }

  function getLevelLimit() {
    const storedLevelLimit = Number.parseInt(localStorage.getItem("levelLimit"), 10);
    return Number.isFinite(storedLevelLimit) && storedLevelLimit > 0
      ? storedLevelLimit
      : Infinity;
  }

  function stopRainIfLevelLimitReached() {
    if (items.some((item) => item.level >= getLevelLimit())) {
      isRaining = false;
    }
  }

  function createLevelOneItem(x, y) {
    const level = 1;
    const levelsData = JSON.parse(localStorage.getItem("levels") || "{}");
    const levelData = levelsData[String(level)] || {};
    const assetManager = getAssetManager();
    const image = levelData.image && assetManager.hasImage(levelData.image)
      ? assetManager.getImage(levelData.image)
      : null;
    const color = levelData.color || [100, 180, 255];
    const imageMode = levelData.imageMode === "fit" ? "fit" : "crop";

    items.push(new Item(x, y, level, image, color, imageMode));
  }

  p.setup = async () => {
    stage = document.createElement("div");
    stage.className = "canvas-stage";
    document.body.appendChild(stage);

    canvas = p.createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    canvas.parent(stage);
    p.frameRate(60);
    resizeCanvasToFit();

    rectCanvas = getRectOfCanvas();

    globals.assetManager = new AssetManager();
    await loadAssets();

    engine = Matter.Engine.create();
    engine.gravity.y = 0.85;
    globals.engine = engine;
    ground = new Ground({ x: CANVAS_WIDTH / 2, y: 900 });

    // Detect circle collisions
    Matter.Events.on(engine, "collisionStart", (event) => {
      for (const pair of event.pairs) {
        const itemA = items.find((item) => item.body === pair.bodyA);
        const itemB = items.find((item) => item.body === pair.bodyB);

        if (itemA && itemB) {
          const bounceDirections = [
            { x: -1, y: 0 },
            { x: 1, y: 0 },
            { x: 0, y: -1 }
          ];
          const addRandomBounce = (body) => {
            const direction = bounceDirections[Math.floor(Math.random() * bounceDirections.length)];
            const bounceBoost = 0.25;
            Matter.Body.setVelocity(body, {
              x: body.velocity.x + direction.x * bounceBoost,
              y: body.velocity.y + direction.y * bounceBoost
            });
          };

          addRandomBounce(pair.bodyA);
          addRandomBounce(pair.bodyB);
        }

        pendingMerges.push([
          pair.bodyA,
          pair.bodyB
        ]);
      }
    });

  }

  p.windowResized = resizeCanvasToFit;

  function resizeCanvasToFit() {
    if (!stage) return;

    const widthScale = p.windowWidth / CANVAS_WIDTH;
    const heightScale = p.windowHeight / CANVAS_HEIGHT;
    const scaleFactor = Math.min(1, widthScale, heightScale);

    stage.style.transform = `scale(${scaleFactor})`;
  
  }

  p.mousePressed = (event) => {
    if (document.querySelector(".options, .input-popup-overlay")) return;

    const bounds = canvas.elt.getBoundingClientRect();
    if (
      !Number.isFinite(event?.clientX) || !Number.isFinite(event?.clientY) ||
      !bounds.width || !bounds.height ||
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom
    ) return;

    const x = ((event.clientX - bounds.left) / bounds.width) * p.width;
    const y = ((event.clientY - bounds.top) / bounds.height) * p.height;
    createLevelOneItem(x, y);
  }

  p.keyPressed = async () => {
    if (document.querySelector(".input-popup-overlay")) return;

    if (p.key === 'b' || p.key === 'B') {
      const bounceFactor = Item.randomizeBounceFactor();
      for (const item of items) {
        Matter.Body.set(item.body, "restitution", bounceFactor);
      }
      console.log(`Bounce factor set to ${bounceFactor.toFixed(2)}`);
    }

    if (p.key === 'p' || p.key === 'P') {
      isRaining = true;
      rainElapsed = rainInterval;
    }

    if (p.key === 's' || p.key === 'S') {
      isRaining = false;
    }

    if (p.key === 'o' || p.key === 'O') {
      if (document.querySelector(".options")) {
        document.querySelector(".options").remove();
        return;
      }

      const optionsDiv = createOptionsDiv();
      document.body.appendChild(optionsDiv);
    }

    if (p.key === 'l' || p.key === 'L') {
      const limit = await showInputPopup({ title: "Level limit" });
      if (limit) {
        const levelLimit = parseInt(limit);
        if (!isNaN(levelLimit)) {
          localStorage.setItem("levelLimit", levelLimit);
          console.log(`Level limit set to ${levelLimit}`);
        } else {
          console.error("Invalid level limit");
        }
      }
    }

  }

  p.draw = async () => {
    p.background('black');
    stopRainIfLevelLimitReached();
    engine.timing.timeScale = p.millis() < slowMoUntil ? 0.75 : 1;

    if (isRaining) {
      rainElapsed += p.deltaTime * engine.timing.timeScale;
    }
    if (isRaining && rainElapsed >= rainInterval) {
      createLevelOneItem(CANVAS_WIDTH / 2, -50);
      rainElapsed -= rainInterval;
    }

    Matter.Engine.update(engine);
    ground.display();

    processMerges();
    stopRainIfLevelLimitReached();

    for (let item of items) {
      item.display();
    }

  };

  function processMerges() {
    const merged = new Set();
    const levelLimit = getLevelLimit();

    for (const [bodyA, bodyB] of pendingMerges) {
      const itemA = items.find(i => i.body === bodyA);
      const itemB = items.find(i => i.body === bodyB);

      if (!itemA || !itemB) continue;

      // Already merged during this update
      if (merged.has(itemA) || merged.has(itemB)) continue;

      // Only merge circles with the same level
      if (itemA.level !== itemB.level) continue;
      // Do not merge items at the maximum configured level.
      if (itemA.level >= levelLimit) continue;

      merged.add(itemA);
      merged.add(itemB);

      const massA = bodyA.mass;
      const massB = bodyB.mass;
      const totalMass = massA + massB;

      const x =
        (bodyA.position.x * massA + bodyB.position.x * massB) /
        totalMass;

      const y =
        (bodyA.position.y * massA + bodyB.position.y * massB) /
        totalMass;

      const velocityX =
        (bodyA.velocity.x * massA + bodyB.velocity.x * massB) /
        totalMass;

      const velocityY =
        (bodyA.velocity.y * massA + bodyB.velocity.y * massB) /
        totalMass;

      Matter.Composite.remove(engine.world, bodyA);
      Matter.Composite.remove(engine.world, bodyB);

      items = items.filter(i => i !== itemA && i !== itemB);

      // Create next-level item
      const nextLevel = itemA.level + 1;
      slowMoUntil = Math.max(slowMoUntil, p.millis() + 2000);
      const levelsData = JSON.parse(localStorage.getItem("levels") || "{}");
      const nextLevelData = levelsData[String(nextLevel)] || {};
      const assetManager = getAssetManager();

      playMergeAudio(nextLevel, nextLevelData.audio, assetManager);

      const image = nextLevelData.image && assetManager.hasImage(nextLevelData.image)
        ? assetManager.getImage(nextLevelData.image)
        : null;
      const color = nextLevelData.color || [100, 180, 255];
      const imageMode = nextLevelData.imageMode === "fit" ? "fit" : "crop";
      const newItem = new Item(x, y, nextLevel, image, color, imageMode);

      Matter.Body.setVelocity(newItem.body, {
        x: velocityX,
        y: velocityY
      });

      items.push(newItem);
    }

    pendingMerges = [];
  }
};

const app = new p5(sketch);

globals.p = app;

export default app;
