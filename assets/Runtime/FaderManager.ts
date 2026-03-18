import { director, Node } from "cc";
import Singleton from "../Base/Singleton";
import { DEFAULT_DURATION, DrawManager } from "../Scripts/UI/DrawManager";
import { createUINode } from "../Utils";

export default class FaderManager extends Singleton {
  static get Instance() {
    return super.GetInstance<FaderManager>();
  }

  private _fader: DrawManager = null;

  get fader() {
    if (this._fader?.node?.isValid) {
      return this._fader;
    }

    const scene = director.getScene();
    if (!scene) {
      throw new Error("Scene not found");
    }

    const root = scene.getChildByName("Canvas") as unknown as Node | null;

    if (!root) {
      throw new Error("Canvas node not found");
    }

    const fadeNode = createUINode("Fader");
    fadeNode.setParent(root);
    fadeNode.setPosition(0, 0, 0);
    fadeNode.setSiblingIndex(root.children.length - 1);
    this._fader = fadeNode.addComponent(DrawManager);
    this._fader.init();

    return this._fader;
  }

  fadeIn(duration = DEFAULT_DURATION) {
    return this.fader.fadeIn(duration);
  }

  fadeOut(duration = DEFAULT_DURATION) {
    return this.fader.fadeOut(duration);
  }

  mask(duration = DEFAULT_DURATION) {
    return this.fader.mask(duration);
  }
}
