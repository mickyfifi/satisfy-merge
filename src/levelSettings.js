import 'material-icons/iconfont/material-icons.css';
import { getAssetManager } from "globals";
import { getRandomInt } from 'toolkit/system/Helper';

export function createLevelSettingsDiv(levels, applyCallback = (newLevels) => {}) {
  const levelSettingsDiv = document.createElement("div");
  levelSettingsDiv.classList.add("level-settings");

  const mainTab = createMainTab({}, levelSettingsDiv);
  
  mainTab.buttonClose.addEventListener("click", () => {
    levelSettingsDiv.remove();
  });

  levelSettingsDiv.appendChild(mainTab.tab);

  return {
    'main': levelSettingsDiv
  };
}

function createMainTab(levels, parentTab) {
  const draft = { ...levels }
  const mainTab = document.createElement("div");
  mainTab.classList.add("main");

  mainTab.appendChild(document.createElement("h2")).textContent = "Levels";

  let levelListDiv = null;
  let addCallback = null;
  let editCallback = null;

  addCallback = (order, newLevel) => {
    draft[order] = newLevel;
    const newLevelListDiv = createLevelList(draft, editCallback);
    mainTab.replaceChild(newLevelListDiv.main, levelListDiv.main);

    levelListDiv = newLevelListDiv;

    mainTab.style.display = 'flex';
  };

  editCallback = (order, level) => {
    mainTab.style.display = 'none';
    const editorTab = createLevelEditorTab(order, level, addCallback);
    editorTab.buttonClose.addEventListener('click', () => {
      mainTab.style.display = 'flex';
    });
    parentTab.appendChild(editorTab.main);
  };

  levelListDiv = createLevelList(draft, editCallback);

  mainTab.appendChild(levelListDiv.main);

  const buttonsDiv = document.createElement("div");

  buttonsDiv.classList.add("buttons");

  const buttonAdd = document.createElement("button");
  buttonAdd.classList.add("btn-1");
  buttonAdd.style.backgroundColor = "#6bcdf0";
  buttonAdd.textContent = "Add";
  

  buttonAdd.addEventListener('click', () => {
    mainTab.style.display = 'none';
    const editorTab = createLevelEditorTab(String(Object.keys(draft).length + 1), null, addCallback);
    editorTab.buttonClose.addEventListener('click', () => {
      mainTab.style.display = 'flex';
    });
    parentTab.appendChild(editorTab.main);
  });
  buttonsDiv.appendChild(buttonAdd);

  const buttonApply = document.createElement("button");
  buttonApply.classList.add("btn-1");
  buttonApply.style.backgroundColor = "#6bcdf0";
  buttonApply.textContent = "Save";
  buttonsDiv.appendChild(buttonApply);

  const buttonClose = document.createElement("button");
  buttonClose.classList.add("btn-1");
  buttonClose.id = "levelSettingsBtnClose";
  buttonClose.style.backgroundColor = "#6bcdf0";
  buttonClose.textContent = "Close";
  buttonClose.addEventListener("click", () => {
    mainTab.remove();
  });

  buttonsDiv.appendChild(buttonClose);

  mainTab.appendChild(buttonsDiv);

  return {
    "tab": mainTab,
    "buttonClose": buttonClose
  };

}

function createLevelList(levels, editCallback = (order, level) => {}) {
  const levelList = document.createElement("ol");
  levelList.classList.add("level-list"); 

  for (const [order, level] of Object.entries(levels)) {
    const item = document.createElement("li");

    const container = document.createElement("div");

    const displayContainer = document.createElement("div");
    displayContainer.textContent = `${level.label}`;

    const buttons = document.createElement("div");
    buttons.classList.add("buttons");
    
    const buttonRemove = document.createElement("button");
    buttonRemove.classList.add("btn-1");
    buttonRemove.addEventListener('click', () => {
      item.remove();
      delete levels[order];
    })

    const iTagRemove = document.createElement("i");
    iTagRemove.className = "material-icons";
    iTagRemove.textContent = "delete";
    iTagRemove.style.fontSize = "16px";
    buttonRemove.appendChild(iTagRemove);

    const buttonEdit = document.createElement("button");
    buttonEdit.classList.add("btn-1");
    buttonEdit.addEventListener('click', () => {
      editCallback(order, level);
    });

    const iTagEdit = document.createElement("i");
    iTagEdit.className = "material-icons";
    iTagEdit.textContent = "edit";
    iTagEdit.style.fontSize = "16px";
    buttonEdit.appendChild(iTagEdit);

    buttons.append(buttonEdit, buttonRemove);
  
    container.append(displayContainer, buttons);

    item.appendChild(container);

    levelList.appendChild(item);
    
  }

  return {
    'main': levelList
  };
}


function createLevelEditorTab(order, level, applyCallback = () => {}) {
  const initialLevel = level && typeof level === "object" ? level : {};
  const draft = { ...initialLevel };
  let previewImage = null;
  let previewAudio = null;

  const levelEditor = document.createElement("div");
  levelEditor.classList.add("level-editor");

  const displayDiv = document.createElement("div");
  displayDiv.classList.add("display");

  const iconsDiv = document.createElement("div");
  iconsDiv.classList.add("icons");

  const orderText = document.createElement('div');
  orderText.textContent = String(order);

  const audioIcon = document.createElement('i');
  audioIcon.className = "material-icons";
  audioIcon.textContent = "volume_up";
  audioIcon.style.fontSize = "18px";
  audioIcon.setAttribute("aria-label", "Audio available");
  audioIcon.style.display = draft.audio ? 'block' : 'none';

  iconsDiv.append(orderText, audioIcon);

  const itemPreview = document.createElement("canvas");
  itemPreview.classList.add("item-preview");
  itemPreview.width = 160;
  itemPreview.height = 160;
  itemPreview.setAttribute("aria-label", "Item preview");

  const thirdDummy = document.createElement('div');
  thirdDummy.textContent = '\u00A0';

  displayDiv.append(iconsDiv, itemPreview, thirdDummy);

  levelEditor.appendChild(displayDiv);

  // Form Div

  const formDiv = document.createElement('div');
  formDiv.className = "form";

  // Label Field

  const labelField = document.createElement('div');
  labelField.className = "field";

  const labelFieldLabel = document.createElement('div');
  labelFieldLabel.textContent = "Label";
  const labelFieldInput = document.createElement('input');
  labelFieldInput.type = "text";
  labelFieldInput.className = "ui-input";
  labelFieldInput.dataset.field = "label";
  labelFieldInput.value = initialLevel.label ?? '';

  const labelInputPlaceholders = ['TurboBounce', 'Squishy Ball', 'Round and Round', 'Mystic Globe', 'Nova Sphere', 'Thunder Orb', 'Gravity Ball', 'Fireball', 'Beautiful Memory', 'Happy Pill', 'Last Level', 'Rookie']

  labelFieldInput.placeholder = `Ex. ${labelInputPlaceholders[getRandomInt(0, labelInputPlaceholders.length - 1)]}`;

  labelField.append(labelFieldLabel, labelFieldInput);

  formDiv.appendChild(labelField);

  // Image Field

  const imageField = document.createElement('div');
  imageField.className = "field";

  const imageFieldLabel = document.createElement('div');
  imageFieldLabel.textContent = 'Image';
  const imageFieldInput = document.createElement('input');

  imageFieldInput.type = "file"
  imageFieldInput.dataset.field = "image";
  imageFieldInput.accept = "image/*";

  const imageFieldRemoveBtn = document.createElement('button');
  imageFieldRemoveBtn.textContent = 'Remove Image';
  imageFieldRemoveBtn.className = "btn-red";
  imageFieldRemoveBtn.type = "button";
  imageFieldRemoveBtn.style.display = draft.image ? 'block' : 'none';

  imageField.append(imageFieldLabel, imageFieldInput, imageFieldRemoveBtn);

  formDiv.appendChild(imageField);

  
  // Audio Field

  const audioField = document.createElement('div');
  audioField.className = "field";

  const audioFieldLabel = document.createElement('div');
  audioFieldLabel.textContent = 'Audio';
  const audioFieldInput = document.createElement('input');

  audioFieldInput.type = "file"
  audioFieldInput.dataset.field = "audio";
  audioFieldInput.accept = "audio/*";

  const audioFieldButtons = document.createElement('div');
  audioFieldButtons.className = "audio-field-buttons";
  audioFieldButtons.style.display = 'grid';
  audioFieldButtons.style.gridTemplateColumns = '1fr 1fr';
  audioFieldButtons.style.columnGap = '4px';
  audioFieldButtons.style.display = draft.audio ? 'grid' : 'none';

  const audioFieldPlayBtn = document.createElement('button');
  audioFieldPlayBtn.type = "button";
  audioFieldPlayBtn.classList.add('btn-custom1');
  audioFieldPlayBtn.textContent = 'Play';

  const audioFieldRemoveBtn = document.createElement('button');
  audioFieldRemoveBtn.type = "button";
  audioFieldRemoveBtn.classList.add('btn-red');
  audioFieldRemoveBtn.textContent = 'Remove';

  audioFieldButtons.append(audioFieldPlayBtn, audioFieldRemoveBtn);

  audioField.append(audioFieldLabel, audioFieldInput, audioFieldButtons);

  formDiv.appendChild(audioField);

  // Color field

  const colorField = document.createElement('div');
  colorField.className = 'field';
  const colorFieldLabel = document.createElement('div');
  colorFieldLabel.textContent = 'Color';

  const colorFieldPicker = document.createElement('input');
  colorFieldPicker.type = 'color';
  colorFieldPicker.dataset.field = "color";
  colorFieldPicker.classList.add('btn-custom1');
  colorFieldPicker.style.padding = '4px';
  colorFieldPicker.value = /^#[\da-f]{6}$/i.test(draft.color || "") ? draft.color : "#64B4FF";

  colorField.append(colorFieldLabel, colorFieldPicker);

  formDiv.appendChild(colorField);

  // Image mode field

  const imageModeField = document.createElement('div');
  imageModeField.className = "field";

  const imageModeFieldLabel = document.createElement('div');
  imageModeFieldLabel.textContent = 'Image Mode';

  const imageModeDropdown = document.createElement('select');
  imageModeDropdown.dataset.field = "imageMode";
  imageModeDropdown.classList.add('dropdown-custom1');

  const imageModeValues = {
    'fit': 'Image Fit',
    'crop': 'Image Crop'
  };

  for (const [key, value] of Object.entries(imageModeValues)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = value;
    imageModeDropdown.appendChild(option);
  }
  imageModeDropdown.value = draft.imageMode === "crop" ? "crop" : "fit";

  imageModeField.append(imageModeFieldLabel, imageModeDropdown);

  formDiv.appendChild(imageModeField);

  levelEditor.appendChild(formDiv);

  // Confirmation Buttons

  const confirmationButtons = document.createElement('div');
  confirmationButtons.style.display = "flex";
  confirmationButtons.style.justifyContent = "center";
  confirmationButtons.style.gap = "8px";

  const buttonApply = document.createElement("button");
  buttonApply.classList.add("btn-1");
  buttonApply.type = "button";
  buttonApply.style.backgroundColor = "#8cf6a8";
  buttonApply.textContent = "Apply";

  const buttonClose = document.createElement("button");
  buttonClose.classList.add("btn-1");
  buttonClose.type = "button";
  buttonClose.style.backgroundColor = "#f2c4c4";
  buttonClose.textContent = "Close";

  confirmationButtons.append(buttonApply, buttonClose);

  levelEditor.appendChild(confirmationButtons);

  const updatePreview = () => drawItemPreview(
    itemPreview,
    previewImage,
    colorFieldPicker.value,
    imageModeDropdown.value
  );

  const loadPreviewImage = (source) => {
    if (!source) {
      previewImage = null;
      updatePreview();
      return;
    }

    const imagePreview = new Image();
    imagePreview.onload = () => {
      previewImage = imagePreview;
      updatePreview();
    };
    imagePreview.onerror = () => {
      previewImage = null;
      updatePreview();
    };
    imagePreview.src = source;
  };

  labelFieldInput.addEventListener("input", () => {
    draft.label = labelFieldInput.value;
  });

  imageFieldInput.addEventListener("change", async () => {
    const file = imageFieldInput.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      const source = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      draft.image = source;
      imageFieldRemoveBtn.style.display = 'block';
      loadPreviewImage(source);
    } catch (error) {
      console.error("Could not read level image", error);
    }
  });

  imageFieldRemoveBtn.addEventListener("click", () => {
    delete draft.image;
    imageFieldInput.value = "";
    imageFieldRemoveBtn.style.display = 'none';
    previewImage = null;
    updatePreview();
  });

  audioFieldInput.addEventListener("change", async () => {
    const file = audioFieldInput.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      draft.audio = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      audioIcon.style.display = 'block';
      audioFieldButtons.style.display = 'grid';
    } catch (error) {
      console.error("Could not read level audio", error);
    }
  });

  audioFieldPlayBtn.addEventListener("click", () => {
    if (!draft.audio) return;
    if (previewAudio) previewAudio.pause();
    previewAudio = new Audio(draft.audio);
    previewAudio.play().catch((error) => console.error("Could not play level audio", error));
  });

  audioFieldRemoveBtn.addEventListener("click", () => {
    delete draft.audio;
    audioFieldInput.value = "";
    if (previewAudio) {
      previewAudio.pause();
      previewAudio = null;
    }
    audioIcon.style.display = 'none';
    audioFieldButtons.style.display = 'none';
  });

  colorFieldPicker.addEventListener("input", () => {
    draft.color = colorFieldPicker.value;
    updatePreview();
  });

  imageModeDropdown.addEventListener("change", () => {
    draft.imageMode = imageModeDropdown.value;
    updatePreview();
  });

  buttonApply.addEventListener("click", () => {
    const savedLevel = level && typeof level === "object" ? level : {};
    savedLevel.label = labelFieldInput.value ? labelFieldInput.value : '';
    savedLevel.color = colorFieldPicker.value;
    savedLevel.imageMode = imageModeDropdown.value;
    if (draft.image) savedLevel.image = draft.image;
    else delete savedLevel.image;
    if (draft.audio) savedLevel.audio = draft.audio;
    else delete savedLevel.audio;

    applyCallback(order, savedLevel);
    levelEditor.remove();
  });

  buttonClose.addEventListener("click", () => {
    if (previewAudio) previewAudio.pause();
    levelEditor.remove();
  });

  if (draft.image) loadPreviewImage(draft.image);
  else updatePreview();

  return {
    "buttonClose": buttonClose,
    "main": levelEditor,
    "order": order,
    "oldLevel": level
  }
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

// function updateOrderButtons(optionListDiv) {
//   const options = [...optionListDiv.querySelectorAll(":scope > .option")];
//   options.forEach((option, index) => {
//     const [upButton, downButton] = option.querySelectorAll(".option-actions button");
//     upButton.disabled = index === 0;
//     downButton.disabled = index === options.length - 1;
//   });
// }

// function readFileAsDataUrl(file) {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result);
//     reader.onerror = () => reject(reader.error);
//     reader.readAsDataURL(file);
//   });
// }

// function createOption(savedLevel = {}, optionListDiv) {

//   const optionDiv = document.createElement("div");

//   optionDiv.classList.add("option");

//   const label = document.createElement("input");
//   label.type = "text";
//   label.dataset.field = "label";
//   label.placeholder = "Level";
//   label.value = savedLevel.label || "";
//   optionDiv.appendChild(label);

//   const actions = document.createElement("div");
//   actions.className = "option-actions";

//   const upButton = document.createElement("button");
//   upButton.type = "button";
//   upButton.textContent = "Up";
//   upButton.setAttribute("aria-label", "Move level up");
//   upButton.title = "Move up";
//   upButton.addEventListener("click", () => {
//     const previousOption = optionDiv.previousElementSibling;
//     if (previousOption) optionListDiv.insertBefore(optionDiv, previousOption);
//     updateOrderButtons(optionListDiv);
//   });
//   actions.appendChild(upButton);

//   const downButton = document.createElement("button");
//   downButton.type = "button";
//   downButton.textContent = "Down";
//   downButton.setAttribute("aria-label", "Move level down");
//   downButton.title = "Move down";
//   downButton.addEventListener("click", () => {
//     const nextOption = optionDiv.nextElementSibling;
//     if (nextOption) optionListDiv.insertBefore(nextOption, optionDiv);
//     updateOrderButtons(optionListDiv);
//   });
//   actions.appendChild(downButton);

//   const removeButton = document.createElement("button");
//   removeButton.type = "button";
//   removeButton.textContent = "Remove";
//   removeButton.addEventListener("click", () => {
//     optionDiv.remove();
//     updateOrderButtons(optionListDiv);
//   });
//   actions.appendChild(removeButton);
//   optionDiv.appendChild(actions);

//   const labelImage = document.createElement("div");
//   labelImage.textContent = savedLevel.image ? "Image: saved" : "Image: ";
  
//   optionDiv.appendChild(labelImage);

//   const imageInput = document.createElement("input");
//   imageInput.type = "file";
//   imageInput.dataset.field = "image";
//   imageInput.accept = "image/*";
//   const imageField = document.createElement("div");
//   imageField.classList.add("item-preview-field");
//   imageField.appendChild(imageInput);

//   const itemPreview = document.createElement("canvas");
//   itemPreview.classList.add("item-preview");
//   itemPreview.width = 160;
//   itemPreview.height = 160;
//   itemPreview.setAttribute("aria-label", "Item preview");
//   imageField.appendChild(itemPreview);
//   optionDiv.appendChild(imageField);
//   optionDiv.savedImage = savedLevel.image || null;
//   let previewImage = null;
//   const updateItemPreview = () => drawItemPreview(
//     itemPreview,
//     previewImage,
//     colorInput.input.value,
//     imageModeInput.input.value
//   );
//   const loadPreviewImage = (src) => {
//     if (!src) {
//       previewImage = null;
//       updateItemPreview();
//       return;
//     }

//     const loadedImage = new Image();
//     loadedImage.onload = () => {
//       previewImage = loadedImage;
//       updateItemPreview();
//     };
//     loadedImage.onerror = () => {
//       previewImage = null;
//       updateItemPreview();
//     };
//     loadedImage.src = src;
//   };

//   if (savedLevel.image) loadPreviewImage(savedLevel.image);

//   imageInput.addEventListener("change", async () => {
//     const file = imageInput.files[0];
//     labelImage.textContent = imageInput.files[0]
//       ? `Image: ${imageInput.files[0].name}`
//       : optionDiv.savedImage ? "Image: saved" : "Image: ";
//     if (!file) return;

//     try {
//       loadPreviewImage(await readFileAsDataUrl(file));
//     } catch (error) {
//       console.error("Could not preview level image", error);
//     }
//   });

//   const labelAudio = document.createElement("div");
//   labelAudio.textContent = savedLevel.audio ? "Audio: saved" : "Audio: ";
  
//   optionDiv.appendChild(labelAudio);

//   const audioInput = document.createElement("input");
//   audioInput.type = "file";
//   audioInput.dataset.field = "audio";
//   audioInput.accept = "audio/*";
//   optionDiv.appendChild(audioInput);
//   optionDiv.savedAudio = savedLevel.audio || null;
//   audioInput.addEventListener("change", () => {
//     labelAudio.textContent = audioInput.files[0]
//       ? `Audio: ${audioInput.files[0].name}`
//       : optionDiv.savedAudio ? "Audio: saved" : "Audio: ";
//   });

//   const labelColor = document.createElement("div");
//   labelColor.textContent = "Color: ";
//   optionDiv.appendChild(labelColor);

//   const initialColor = /^#[\da-f]{6}$/i.test(savedLevel.color || "")
//     ? savedLevel.color
//     : "#64b4ff";
//   const colorInput = createColorPicker(initialColor);
//   optionDiv.appendChild(colorInput.wrapper);
//   colorInput.input.addEventListener("input", updateItemPreview);

//   const labelImageMode = document.createElement("div");
//   labelImageMode.textContent = "Image mode: ";
//   optionDiv.appendChild(labelImageMode);

//   const imageModeInput = createDropdown(
//     [["fit", "Image fit"], ["crop", "Image crop"]],
//     savedLevel.imageMode === "fit" ? "fit" : "crop"
//   );
//   optionDiv.appendChild(imageModeInput.wrapper);
//   imageModeInput.input.addEventListener("change", updateItemPreview);
//   updateItemPreview();

//   return optionDiv;

// }

// function createColorPicker(initialColor) {
//   const wrapper = document.createElement("div");
//   wrapper.className = "custom-color-picker";

//   const valueInput = document.createElement("input");
//   valueInput.type = "text";
//   valueInput.dataset.field = "color";
//   valueInput.value = initialColor;
//   valueInput.tabIndex = -1;
//   valueInput.setAttribute("aria-hidden", "true");
//   valueInput.className = "custom-control-value";

//   const trigger = document.createElement("button");
//   trigger.type = "button";
//   trigger.className = "color-picker-trigger";
//   trigger.setAttribute("aria-label", "Choose item color");
//   trigger.innerHTML = '<span class="color-picker-swatch"></span><span class="color-picker-value"></span><span>▾</span>';
//   const swatch = trigger.querySelector(".color-picker-swatch");
//   const valueText = trigger.querySelector(".color-picker-value");

//   const popover = document.createElement("div");
//   popover.className = "color-picker-popover";
//   popover.hidden = true;
//   const area = document.createElement("div");
//   area.className = "color-picker-area";
//   area.tabIndex = 0;
//   area.setAttribute("role", "slider");
//   area.setAttribute("aria-label", "Color saturation and brightness");
//   area.setAttribute("aria-valuemin", "0");
//   area.setAttribute("aria-valuemax", "100");
//   const hue = document.createElement("input");
//   hue.type = "range";
//   hue.min = "0";
//   hue.max = "359";
//   hue.value = "210";
//   hue.className = "color-picker-hue";
//   hue.setAttribute("aria-label", "Color hue");
//   const hex = document.createElement("input");
//   hex.type = "text";
//   hex.className = "color-picker-hex";
//   hex.setAttribute("aria-label", "Hex color value");
//   hex.maxLength = 7;
//   popover.append(area, hue, hex);
//   wrapper.append(valueInput, trigger, popover);

//   let currentHue = 210;
//   let saturation = 0.61;
//   let brightness = 1;
//   [currentHue, saturation, brightness] = hexToHsv(initialColor);
//   const render = () => {
//     const color = hsvToHex(currentHue, saturation, brightness);
//     valueInput.value = color;
//     hex.value = color;
//     swatch.style.backgroundColor = color;
//     valueText.textContent = color.toUpperCase();
//     area.style.backgroundColor = `hsl(${currentHue} 100% 50%)`;
//     valueInput.dispatchEvent(new Event("input", { bubbles: true }));
//   };
//   const updateArea = (event) => {
//     const bounds = area.getBoundingClientRect();
//     saturation = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
//     brightness = 1 - Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
//     render();
//   };
//   area.addEventListener("pointerdown", (event) => {
//     area.setPointerCapture(event.pointerId);
//     updateArea(event);
//   });
//   area.addEventListener("pointermove", (event) => {
//     if (area.hasPointerCapture(event.pointerId)) updateArea(event);
//   });
//   hue.addEventListener("input", () => {
//     currentHue = Number(hue.value);
//     render();
//   });
//   hex.addEventListener("change", () => {
//     if (!/^#[\da-f]{6}$/i.test(hex.value)) {
//       hex.value = valueInput.value;
//       return;
//     }
//     valueInput.value = hex.value;
//     [currentHue, saturation, brightness] = hexToHsv(hex.value);
//     hue.value = String(Math.round(currentHue));
//     area.style.backgroundColor = `hsl(${currentHue} 100% 50%)`;
//     swatch.style.backgroundColor = hex.value;
//     valueText.textContent = hex.value.toUpperCase();
//     valueInput.dispatchEvent(new Event("input", { bubbles: true }));
//   });
//   trigger.addEventListener("click", () => {
//     popover.hidden = !popover.hidden;
//     trigger.setAttribute("aria-expanded", String(!popover.hidden));
//   });
//   document.addEventListener("pointerdown", (event) => {
//     if (!wrapper.contains(event.target)) {
//       popover.hidden = true;
//       trigger.setAttribute("aria-expanded", "false");
//     }
//   });
//   render();
//   return { wrapper, input: valueInput };
// }

// function createDropdown(choices, initialValue) {
//   const wrapper = document.createElement("div");
//   wrapper.className = "custom-dropdown";
//   const valueInput = document.createElement("input");
//   valueInput.type = "text";
//   valueInput.dataset.field = "imageMode";
//   valueInput.className = "custom-control-value";
//   valueInput.tabIndex = -1;
//   valueInput.setAttribute("aria-hidden", "true");

//   const trigger = document.createElement("button");
//   trigger.type = "button";
//   trigger.className = "custom-dropdown-trigger";
//   trigger.setAttribute("aria-haspopup", "listbox");
//   trigger.setAttribute("aria-expanded", "false");
//   const menu = document.createElement("div");
//   menu.className = "custom-dropdown-menu";
//   menu.setAttribute("role", "listbox");
//   menu.hidden = true;

//   for (const [value, label] of choices) {
//     const option = document.createElement("button");
//     option.type = "button";
//     option.className = "custom-dropdown-option";
//     option.setAttribute("role", "option");
//     option.dataset.value = value;
//     option.textContent = label;
//     option.addEventListener("click", () => {
//       valueInput.value = value;
//       trigger.firstChild.textContent = label;
//       menu.querySelectorAll("[aria-selected]").forEach((item) => item.removeAttribute("aria-selected"));
//       option.setAttribute("aria-selected", "true");
//       menu.hidden = true;
//       trigger.setAttribute("aria-expanded", "false");
//       valueInput.dispatchEvent(new Event("change", { bubbles: true }));
//     });
//     menu.appendChild(option);
//   }

//   const selected = choices.find(([value]) => value === initialValue) || choices[0];
//   valueInput.value = selected[0];
//   trigger.append(document.createTextNode(selected[1]), document.createElement("span"));
//   trigger.lastChild.textContent = "▾";
//   menu.querySelector(`[data-value="${selected[0]}"]`)?.setAttribute("aria-selected", "true");
//   trigger.addEventListener("click", () => {
//     menu.hidden = !menu.hidden;
//     trigger.setAttribute("aria-expanded", String(!menu.hidden));
//   });
//   wrapper.append(valueInput, trigger, menu);
//   return { wrapper, input: valueInput };
// }

// function hsvToHex(hue, saturation, value) {
//   const chroma = value * saturation;
//   const section = hue / 60;
//   const secondary = chroma * (1 - Math.abs(section % 2 - 1));
//   const offset = value - chroma;
//   const [red, green, blue] = section < 1 ? [chroma, secondary, 0]
//     : section < 2 ? [secondary, chroma, 0]
//       : section < 3 ? [0, chroma, secondary]
//         : section < 4 ? [0, secondary, chroma]
//           : section < 5 ? [secondary, 0, chroma]
//             : [chroma, 0, secondary];
//   return `#${[red, green, blue].map((channel) => Math.round((channel + offset) * 255).toString(16).padStart(2, "0")).join("")}`;
// }

// function hexToHsv(hex) {
//   const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16) / 255);
//   const [red, green, blue] = channels;
//   const maximum = Math.max(red, green, blue);
//   const minimum = Math.min(red, green, blue);
//   const difference = maximum - minimum;
//   let hue = 0;
//   if (difference) {
//     if (maximum === red) hue = 60 * (((green - blue) / difference) % 6);
//     else if (maximum === green) hue = 60 * ((blue - red) / difference + 2);
//     else hue = 60 * ((red - green) / difference + 4);
//   }
//   return [(hue + 360) % 360, maximum ? difference / maximum : 0, maximum];
// }
