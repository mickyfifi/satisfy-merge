import { getP5 } from "globals";
import cloneDeep from "lodash.clonedeep";

export default class AssetManager {
    constructor() {
        this.images = new Map();
        this.audios = new Map();
    }

    getFileName(src) {
        const url = new URL(src, window.location.href);
        return url.pathname.split("/").pop();
    }

    async loadImage(src) {
      const key = this.getFileName(src);

      if (this.hasImage(key)) {
        return key;
      }

      return await this.loadSetImage(key, src);
    }

    async loadSetImage(name, src) {
      try {
          const image = await getP5().loadImage(src);

          this.images.set(name, image);

          return name;
      } catch (error) {
          throw new Error(`Failed to load image: ${src}`, {
              cause: error
          });
      }
    }

    async loadAudio(src) {
      const key = this.getFileName(src);

      if (this.hasAudio(key)) {
        return key;
      }

      return await this.loadSetAudio(key, src);
    }

    async loadSetAudio(name, src) {
      try {
        const audio = await new Promise((resolve, reject) => {
          const audio = new Audio();

          audio.oncanplaythrough = () => {
              resolve(audio);
          };

          audio.onerror = () => {
              reject(new Error(`Failed to load audio: ${src}`));
          };

          audio.src = src;
          audio.load();
        });

        this.audios.set(name, audio);

        return name;

      } catch (error) {
          throw new Error(`Failed to load audio: ${src}`, {
              cause: error
          });
      }
    }

    getImage(name) {
      if (!this.hasImage(name)) {
        throw new Error('AssetManager: ' + name + ' not found in images')
      }

      return cloneDeep(this.images.get(name));
    }

    getAudio(name) {
      if (!this.hasAudio(name)) {
        throw new Error('AssetManager: ' + name + ' not found in audios')
      }

      return this.audios.get(name).cloneNode();
    }

    hasImage(name) {
      return this.images.has(name);
    }

    hasAudio(name) {
      return this.audios.has(name);
    }

    removeImage(name) {
      this.images.delete(name);
    }

    removeAudio(name) {
      this.audios.delete(name);
    }

    clear() {
        this.images.clear();
        this.audios.clear();
    }
}