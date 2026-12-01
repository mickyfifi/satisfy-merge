import { getAssetManager } from "globals";

export function createOptionsDiv() {
  const optionsDiv = document.createElement("div");
  optionsDiv.classList.add("options");
  optionsDiv.appendChild(document.createElement("h2")).textContent = "Levels";

  const editorFieldDiv = document.createElement("div");
  editorFieldDiv.classList.add("editor-field");

  editorFieldDiv.appendChild(createLevelListContainerDiv());
  editorFieldDiv.appendChild(document.createElement("p")).textContent = "b";

  // const savedLevels = JSON.parse(localStorage.getItem("levels") || "{}");
  // const sortedLevels = Object.entries(savedLevels).sort(
  //   ([keyA], [keyB]) => Number(keyA) - Number(keyB)
  // );
  // for (const [, levelData] of sortedLevels) {
  //   optionListDiv.appendChild(createOption(levelData, optionListDiv));
  // }
  // updateOrderButtons(optionListDiv);
  
  // const addButton = document.createElement("button");
  // addButton.textContent = "Add";

  // addButton.addEventListener("click", () => {
  //   const newOption = createOption({}, optionListDiv);
  //   optionListDiv.appendChild(newOption);
  //   updateOrderButtons(optionListDiv);
  // });

  // const applyButton = document.createElement("button");
  // applyButton.textContent = "Apply";
  // applyButton.addEventListener("click", async () => {
  //   const levels = {};

  //   try {
  //     const options = optionListDiv.querySelectorAll(".option");
  //     for (const [index, option] of options.entries()) {
  //       const labelInput = option.querySelector('[data-field="label"]');
  //       const imageInput = option.querySelector('[data-field="image"]');
  //       const audioInput = option.querySelector('[data-field="audio"]');
  //       const colorInput = option.querySelector('[data-field="color"]');
  //       const imageModeInput = option.querySelector('[data-field="imageMode"]');

  //       const key = String(index + 1);
  //       const label = labelInput.value.trim() || key;

  //       const level = {
  //         label,
  //         color: colorInput.value,
  //         imageMode: imageModeInput.value
  //       };

  //       if (imageInput.files[0]) {
  //         level.image = await readFileAsDataUrl(imageInput.files[0]);
  //       } else if (option.savedImage) {
  //         level.image = option.savedImage;
  //       }
  //       if (audioInput.files[0]) {
  //         level.audio = await readFileAsDataUrl(audioInput.files[0]);
  //       } else if (option.savedAudio) {
  //         level.audio = option.savedAudio;
  //       }
  //       option.savedImage = level.image || null;
  //       option.savedAudio = level.audio || null;
  //       levels[key] = level;
  //     }

  //     localStorage.setItem("levels", JSON.stringify(levels));
  //     await loadAssets();
  //   } catch (error) {
  //     console.error("Could not load assets", error);
  //   }
  // });

  // optionsDiv.appendChild(addButton);
  // optionsDiv.appendChild(applyButton);
  optionsDiv.appendChild(editorFieldDiv);

  return optionsDiv;
}

function createLevelListContainerDiv() {
  const levelListContainerDiv = document.createElement("div");
  levelListContainerDiv.classList.add("level-list-container"); 

  const addLevel = document.createElement("button");
  addLevel.classList.add("button-40");
  addLevel.classList.add("add");
  addLevel.setAttribute("aria-label", "Add new level");
  addLevel.setAttribute("role", "button");
  addLevel.textContent = "+";

  levelListContainerDiv.appendChild(addLevel);

  return levelListContainerDiv;
}

function createLevelListDiv() {
  const levelListDiv = document.createElement("div");
  levelListDiv.classList.add("level-list");
  levelListDiv.setAttribute("aria-label", "Level list");
  levelListDiv.setAttribute("role", "list");

  return levelListDiv;
}

function updateOrderButtons(optionListDiv) {
  const options = [...optionListDiv.querySelectorAll(":scope > .option")];
  options.forEach((option, index) => {
    const [upButton, downButton] = option.querySelectorAll(".option-actions button");
    upButton.disabled = index === 0;
    downButton.disabled = index === options.length - 1;
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function createOption(savedLevel = {}, optionListDiv) {

  const optionDiv = document.createElement("div");

  optionDiv.classList.add("option");

  const label = document.createElement("input");
  label.type = "text";
  label.dataset.field = "label";
  label.placeholder = "Level";
  label.value = savedLevel.label || "";
  optionDiv.appendChild(label);

  const actions = document.createElement("div");
  actions.className = "option-actions";

  const upButton = document.createElement("button");
  upButton.type = "button";
  upButton.textContent = "Up";
  upButton.setAttribute("aria-label", "Move level up");
  upButton.title = "Move up";
  upButton.addEventListener("click", () => {
    const previousOption = optionDiv.previousElementSibling;
    if (previousOption) optionListDiv.insertBefore(optionDiv, previousOption);
    updateOrderButtons(optionListDiv);
  });
  actions.appendChild(upButton);

  const downButton = document.createElement("button");
  downButton.type = "button";
  downButton.textContent = "Down";
  downButton.setAttribute("aria-label", "Move level down");
  downButton.title = "Move down";
  downButton.addEventListener("click", () => {
    const nextOption = optionDiv.nextElementSibling;
    if (nextOption) optionListDiv.insertBefore(nextOption, optionDiv);
    updateOrderButtons(optionListDiv);
  });
  actions.appendChild(downButton);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Remove";
  removeButton.addEventListener("click", () => {
    optionDiv.remove();
    updateOrderButtons(optionListDiv);
  });
  actions.appendChild(removeButton);
  optionDiv.appendChild(actions);

  const labelImage = document.createElement("div");
  labelImage.textContent = savedLevel.image ? "Image: saved" : "Image: ";
  
  optionDiv.appendChild(labelImage);

  const imageInput = document.createElement("input");
  imageInput.type = "file";
  imageInput.dataset.field = "image";
  imageInput.accept = "image/*";
  const imageField = document.createElement("div");
  imageField.classList.add("item-preview-field");
  imageField.appendChild(imageInput);

  const itemPreview = document.createElement("canvas");
  itemPreview.classList.add("item-preview");
  itemPreview.width = 160;
  itemPreview.height = 160;
  itemPreview.setAttribute("aria-label", "Item preview");
  imageField.appendChild(itemPreview);
  optionDiv.appendChild(imageField);
  optionDiv.savedImage = savedLevel.image || null;
  let previewImage = null;
  const updateItemPreview = () => drawItemPreview(
    itemPreview,
    previewImage,
    colorInput.input.value,
    imageModeInput.input.value
  );
  const loadPreviewImage = (src) => {
    if (!src) {
      previewImage = null;
      updateItemPreview();
      return;
    }

    const loadedImage = new Image();
    loadedImage.onload = () => {
      previewImage = loadedImage;
      updateItemPreview();
    };
    loadedImage.onerror = () => {
      previewImage = null;
      updateItemPreview();
    };
    loadedImage.src = src;
  };

  if (savedLevel.image) loadPreviewImage(savedLevel.image);

  imageInput.addEventListener("change", async () => {
    const file = imageInput.files[0];
    labelImage.textContent = imageInput.files[0]
      ? `Image: ${imageInput.files[0].name}`
      : optionDiv.savedImage ? "Image: saved" : "Image: ";
    if (!file) return;

    try {
      loadPreviewImage(await readFileAsDataUrl(file));
    } catch (error) {
      console.error("Could not preview level image", error);
    }
  });

  const labelAudio = document.createElement("div");
  labelAudio.textContent = savedLevel.audio ? "Audio: saved" : "Audio: ";
  
  optionDiv.appendChild(labelAudio);

  const audioInput = document.createElement("input");
  audioInput.type = "file";
  audioInput.dataset.field = "audio";
  audioInput.accept = "audio/*";
  optionDiv.appendChild(audioInput);
  optionDiv.savedAudio = savedLevel.audio || null;
  audioInput.addEventListener("change", () => {
    labelAudio.textContent = audioInput.files[0]
      ? `Audio: ${audioInput.files[0].name}`
      : optionDiv.savedAudio ? "Audio: saved" : "Audio: ";
  });

  const labelColor = document.createElement("div");
  labelColor.textContent = "Color: ";
  optionDiv.appendChild(labelColor);

  const initialColor = /^#[\da-f]{6}$/i.test(savedLevel.color || "")
    ? savedLevel.color
    : "#64b4ff";
  const colorInput = createColorPicker(initialColor);
  optionDiv.appendChild(colorInput.wrapper);
  colorInput.input.addEventListener("input", updateItemPreview);

  const labelImageMode = document.createElement("div");
  labelImageMode.textContent = "Image mode: ";
  optionDiv.appendChild(labelImageMode);

  const imageModeInput = createDropdown(
    [["fit", "Image fit"], ["crop", "Image crop"]],
    savedLevel.imageMode === "fit" ? "fit" : "crop"
  );
  optionDiv.appendChild(imageModeInput.wrapper);
  imageModeInput.input.addEventListener("change", updateItemPreview);
  updateItemPreview();

  return optionDiv;

}

function createColorPicker(initialColor) {
  const wrapper = document.createElement("div");
  wrapper.className = "custom-color-picker";

  const valueInput = document.createElement("input");
  valueInput.type = "text";
  valueInput.dataset.field = "color";
  valueInput.value = initialColor;
  valueInput.tabIndex = -1;
  valueInput.setAttribute("aria-hidden", "true");
  valueInput.className = "custom-control-value";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "color-picker-trigger";
  trigger.setAttribute("aria-label", "Choose item color");
  trigger.innerHTML = '<span class="color-picker-swatch"></span><span class="color-picker-value"></span><span>▾</span>';
  const swatch = trigger.querySelector(".color-picker-swatch");
  const valueText = trigger.querySelector(".color-picker-value");

  const popover = document.createElement("div");
  popover.className = "color-picker-popover";
  popover.hidden = true;
  const area = document.createElement("div");
  area.className = "color-picker-area";
  area.tabIndex = 0;
  area.setAttribute("role", "slider");
  area.setAttribute("aria-label", "Color saturation and brightness");
  area.setAttribute("aria-valuemin", "0");
  area.setAttribute("aria-valuemax", "100");
  const hue = document.createElement("input");
  hue.type = "range";
  hue.min = "0";
  hue.max = "359";
  hue.value = "210";
  hue.className = "color-picker-hue";
  hue.setAttribute("aria-label", "Color hue");
  const hex = document.createElement("input");
  hex.type = "text";
  hex.className = "color-picker-hex";
  hex.setAttribute("aria-label", "Hex color value");
  hex.maxLength = 7;
  popover.append(area, hue, hex);
  wrapper.append(valueInput, trigger, popover);

  let currentHue = 210;
  let saturation = 0.61;
  let brightness = 1;
  [currentHue, saturation, brightness] = hexToHsv(initialColor);
  const render = () => {
    const color = hsvToHex(currentHue, saturation, brightness);
    valueInput.value = color;
    hex.value = color;
    swatch.style.backgroundColor = color;
    valueText.textContent = color.toUpperCase();
    area.style.backgroundColor = `hsl(${currentHue} 100% 50%)`;
    valueInput.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const updateArea = (event) => {
    const bounds = area.getBoundingClientRect();
    saturation = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    brightness = 1 - Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    render();
  };
  area.addEventListener("pointerdown", (event) => {
    area.setPointerCapture(event.pointerId);
    updateArea(event);
  });
  area.addEventListener("pointermove", (event) => {
    if (area.hasPointerCapture(event.pointerId)) updateArea(event);
  });
  hue.addEventListener("input", () => {
    currentHue = Number(hue.value);
    render();
  });
  hex.addEventListener("change", () => {
    if (!/^#[\da-f]{6}$/i.test(hex.value)) {
      hex.value = valueInput.value;
      return;
    }
    valueInput.value = hex.value;
    [currentHue, saturation, brightness] = hexToHsv(hex.value);
    hue.value = String(Math.round(currentHue));
    area.style.backgroundColor = `hsl(${currentHue} 100% 50%)`;
    swatch.style.backgroundColor = hex.value;
    valueText.textContent = hex.value.toUpperCase();
    valueInput.dispatchEvent(new Event("input", { bubbles: true }));
  });
  trigger.addEventListener("click", () => {
    popover.hidden = !popover.hidden;
    trigger.setAttribute("aria-expanded", String(!popover.hidden));
  });
  document.addEventListener("pointerdown", (event) => {
    if (!wrapper.contains(event.target)) {
      popover.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }
  });
  render();
  return { wrapper, input: valueInput };
}

function createDropdown(choices, initialValue) {
  const wrapper = document.createElement("div");
  wrapper.className = "custom-dropdown";
  const valueInput = document.createElement("input");
  valueInput.type = "text";
  valueInput.dataset.field = "imageMode";
  valueInput.className = "custom-control-value";
  valueInput.tabIndex = -1;
  valueInput.setAttribute("aria-hidden", "true");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "custom-dropdown-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const menu = document.createElement("div");
  menu.className = "custom-dropdown-menu";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;

  for (const [value, label] of choices) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "custom-dropdown-option";
    option.setAttribute("role", "option");
    option.dataset.value = value;
    option.textContent = label;
    option.addEventListener("click", () => {
      valueInput.value = value;
      trigger.firstChild.textContent = label;
      menu.querySelectorAll("[aria-selected]").forEach((item) => item.removeAttribute("aria-selected"));
      option.setAttribute("aria-selected", "true");
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      valueInput.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.appendChild(option);
  }

  const selected = choices.find(([value]) => value === initialValue) || choices[0];
  valueInput.value = selected[0];
  trigger.append(document.createTextNode(selected[1]), document.createElement("span"));
  trigger.lastChild.textContent = "▾";
  menu.querySelector(`[data-value="${selected[0]}"]`)?.setAttribute("aria-selected", "true");
  trigger.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    trigger.setAttribute("aria-expanded", String(!menu.hidden));
  });
  wrapper.append(valueInput, trigger, menu);
  return { wrapper, input: valueInput };
}

function hsvToHex(hue, saturation, value) {
  const chroma = value * saturation;
  const section = hue / 60;
  const secondary = chroma * (1 - Math.abs(section % 2 - 1));
  const offset = value - chroma;
  const [red, green, blue] = section < 1 ? [chroma, secondary, 0]
    : section < 2 ? [secondary, chroma, 0]
      : section < 3 ? [0, chroma, secondary]
        : section < 4 ? [0, secondary, chroma]
          : section < 5 ? [secondary, 0, chroma]
            : [chroma, 0, secondary];
  return `#${[red, green, blue].map((channel) => Math.round((channel + offset) * 255).toString(16).padStart(2, "0")).join("")}`;
}

function hexToHsv(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16) / 255);
  const [red, green, blue] = channels;
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const difference = maximum - minimum;
  let hue = 0;
  if (difference) {
    if (maximum === red) hue = 60 * (((green - blue) / difference) % 6);
    else if (maximum === green) hue = 60 * ((blue - red) / difference + 2);
    else hue = 60 * ((red - green) / difference + 4);
  }
  return [(hue + 360) % 360, maximum ? difference / maximum : 0, maximum];
}

function drawItemPreview(canvas, image, color, imageMode) {
  const context = canvas.getContext("2d");
  const center = canvas.width / 2;
  const radius = center - 2;
  const diameter = radius * 2;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.beginPath();
  context.arc(center, center, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();

  if (image) {
    context.save();
    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.clip();

    const scale = imageMode === "crop"
      ? Math.max(diameter / image.width, diameter / image.height)
      : diameter / Math.hypot(image.width, image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(image, center - width / 2, center - height / 2, width, height);
    context.restore();
  }

  context.beginPath();
  context.arc(center, center, radius, 0, Math.PI * 2);
  context.lineWidth = 2;
  context.strokeStyle = image ? color : "#000000";
  context.stroke();
}

export async function loadAssets() {
    const storedLevels = localStorage.getItem("levels");
    const levelsData = storedLevels ? JSON.parse(storedLevels) : {};
    console.log('Assets Loaded');

    for (const [level, data] of Object.entries(levelsData)) {
      if (data.hasOwnProperty("audio")) {
        await getAssetManager().loadSetAudio(data.audio, data.audio);
      }
      
      if (data.hasOwnProperty("image")) {
        await getAssetManager().loadSetImage(data.image, data.image);
      }
    }
    
  }
