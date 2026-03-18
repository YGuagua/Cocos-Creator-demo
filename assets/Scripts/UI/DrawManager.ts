import {
  _decorator,
  Color,
  Component,
  game,
  Graphics,
  Node,
  Size,
  UITransform,
  UIOpacity,
  BlockInputEvents,
} from "cc";
const { ccclass } = _decorator;

enum FADE_STATE_ENUM {
  IDLE = "IDLE",
  FADE_IN = "FADE_IN",
  FADE_OUT = "FADE_OUT",
}

export const DEFAULT_DURATION = 500;

@ccclass("ControllerManager")
export class DrawManager extends Component {
  private ctx: Graphics;
  private state: FADE_STATE_ENUM = FADE_STATE_ENUM.IDLE;
  private oldTime: number = 0;
  private duration: number = 0;
  private fadeResolve: () => void = () => undefined;
  private block: BlockInputEvents;

  init() {
    this.block = this.addComponent(BlockInputEvents);
    this.ctx = this.addComponent(Graphics);
    const transform = this.getComponent(UITransform);
    transform.setAnchorPoint(0.5, 0.5);
    this.syncSize();

    this.setAlpha(1);
  }

  private syncSize() {
    const parentTransform = this.node.parent?.getComponent(UITransform);
    const transform = this.node.getComponent(UITransform);
    const size = parentTransform?.contentSize ?? new Size(0, 0);

    transform.setContentSize(size);
    transform.setAnchorPoint(0.5, 0.5);
    this.node.setPosition(0, 0, 0);
  }

  private getFadeTargets() {
    const parent = this.node.parent;

    if (!parent) {
      return [] as Node[];
    }

    return parent.children.filter(
      (child) => child !== this.node && child.name !== "Camera"
    );
  }

  private setContentAlpha(percent: number) {
    const opacity = Math.round(255 * percent);

    for (const node of this.getFadeTargets()) {
      let uiOpacity = node.getComponent(UIOpacity);

      if (!uiOpacity) {
        uiOpacity = node.addComponent(UIOpacity);
      }

      uiOpacity.opacity = opacity;
    }
  }

  private updateBlockInput(percent: number) {
    this.block.enabled = percent >= 1;
  }

  setAlpha(percent: number) {
    this.syncSize();

    const { width, height } = this.node.getComponent(UITransform).contentSize;

    this.ctx.clear();
    this.ctx.rect(-width / 2, -height / 2, width, height);
    this.ctx.fillColor = new Color(0, 0, 0, 255 * percent);
    this.ctx.fill();
    this.setContentAlpha(1 - percent);
    this.updateBlockInput(percent);
  }

  update() {
    const percent = (game.totalTime - this.oldTime) / this.duration;
    switch (this.state) {
      case FADE_STATE_ENUM.FADE_IN:
        if (percent < 1) {
          this.setAlpha(percent);
        } else {
          this.setAlpha(1);
          this.state = FADE_STATE_ENUM.IDLE;
          this.fadeResolve();
        }
        break;
      case FADE_STATE_ENUM.FADE_OUT:
        if (percent < 1) {
          this.setAlpha(1 - percent);
        } else {
          this.setAlpha(0);
          this.state = FADE_STATE_ENUM.IDLE;
          this.fadeResolve();
        }
        break;
    }
  }

  fadeIn(duration = DEFAULT_DURATION) {
    this.setAlpha(0);
    this.duration = duration;
    this.oldTime = game.totalTime;
    this.state = FADE_STATE_ENUM.FADE_IN;
    return new Promise<void>((resolve) => {
      this.fadeResolve = resolve;
    });
  }

  fadeOut(duration = DEFAULT_DURATION) {
    this.setAlpha(1);
    this.duration = duration;
    this.oldTime = game.totalTime;
    this.state = FADE_STATE_ENUM.FADE_OUT;
    return new Promise<void>((resolve) => {
      this.fadeResolve = resolve;
    });
  }

  mask(duration = DEFAULT_DURATION) {
    this.setAlpha(1);
    return new Promise((resolve) => {
      setTimeout(resolve, duration);
    });
  }
}
