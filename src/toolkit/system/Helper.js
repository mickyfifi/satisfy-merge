// src/elements/Rect.js
import Rect from "../elements/Rect.js";
import { getP5 } from "globals";

export function getDeltaTime() {
  const p = getP5();
  return p.deltaTime / 1000;
}

export function getRectOfCanvas() {
  const p = getP5();
  return new Rect(0, 0, p.width, p.height);
}

export function drawCenterVerticalLine() {
  let canvasRect = getRectOfCanvas();
  getP5().line(canvasRect.centerX, 0, canvasRect.centerX, canvasRect.height);
}

export function drawCenterHorizontalLine() {
  let canvasRect = getRectOfCanvas();
  getP5().line(0, canvasRect.centerY, canvasRect.width, canvasRect.centerY);
}

export function drawCenterLines() {
  drawCenterVerticalLine();
  drawCenterHorizontalLine();
}

export function ToSeconds(timeString) {
  // Check if the input string matches the required format
  const regex = /^(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/;
  const match = timeString.match(regex);

  if (!match) {
    console.error("Invalid time format. Please use HH:MM:SS.mmm.");
    return null;
  }

  // Extract hours, minutes, seconds, and milliseconds from the matched groups
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const seconds = parseInt(match[3], 10);
  const milliseconds = parseInt(match[4], 10);

  // Convert everything to seconds
  const totalSeconds =
    hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;

  return totalSeconds;
}

// function sleepa(ms) {
//     const start = Date.now();
//     while (Date.now() - start < ms) {
//       // busy-wait loop
//     }
// }

export function getRandomInt(min, max) {
  min = Math.ceil(min); // Ensure min is an integer
  max = Math.floor(max); // Ensure max is an integer
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function validateVariable(data, schema) {
  for (const [key, Type] of Object.entries(schema)) {
    const value = data[key];

    if (Type === String || Type === Number || Type === Boolean) {
      if (typeof value !== Type.name.toLowerCase()) {
        throw new Error(`${key} must be a ${Type.name}`);
      }
    } else if (!(value instanceof Type)) {
      throw new Error(`${key} must be an instance of ${Type.name}`);
    }
  }
}

export function getP5TimeString() {
  const milliseconds = getP5().millis()
  if (typeof milliseconds !== "number" || milliseconds < 0) {
    return "00:00:00.000";
  }

  const totalMs = Math.floor(milliseconds);

  const hours = Math.floor(milliseconds / 3600000);
  const minutes = Math.floor((milliseconds % 3600000) / 60000);
  const seconds = Math.floor((milliseconds % 60000) / 1000);
  const ms = totalMs % 1000;

  return `${String(hours).padStart(2, "0")}:` +
         `${String(minutes).padStart(2, "0")}:` +
         `${String(seconds).padStart(2, "0")}.` +
         `${String(ms).padStart(3, "0")}`;
}