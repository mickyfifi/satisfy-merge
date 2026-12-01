export class Settings {

  setLevelLimit(levelLimit) {
    localStorage.setItem("levelLimit", levelLimit);
  }

  getLevelLimit() {
    const levelLimit = localStorage.getItem("levelLimit");
    return levelLimit ? parseInt(levelLimit) : 0;
  }



}