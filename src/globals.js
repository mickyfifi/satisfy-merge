export const globals = {
  p: null,
  assetManager: null,
  engine: null
};

export function getAssetManager() {
  if (!globals.assetManager) {
    throw new Error("Asset Manager has not been initialized");
  }

  return globals.assetManager;

}

export function getP5() {
  if (!globals.p) {
    throw new Error("p5 has not been initialized");
  }

  return globals.p;
}