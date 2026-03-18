import { animation, AnimationClip, Sprite, SpriteFrame } from "cc";
import ResourceManager from "../Runtime/ResourceManager";
import { StateMachine } from "./StateMachine";
import { sortSpriteFrame } from "../Utils";

const ANIMATION_SPEED = 1 / 8;

export default class State {
  private animationClip: AnimationClip;
  constructor(
    private fsm: StateMachine,
    private path: string,
    private wrapMode: AnimationClip.WrapMode = AnimationClip.WrapMode.Normal
  ) {
    this.init();
  }

  async init() {
    const promise = ResourceManager.Instance.loadDir(this.path);
    this.fsm.waitingList.push(promise);
    const spriteFrames = await promise;
    this.animationClip = new AnimationClip();

    const track = new animation.ObjectTrack();
    track.path = new animation.TrackPath()
      .toComponent(Sprite)
      .toProperty("spriteFrame");
    const frames: Array<[number, SpriteFrame]> = sortSpriteFrame(
      spriteFrames
    ).map((item, index) => [ANIMATION_SPEED * index, item]);
    track.channel.curve.assignSorted(frames);

    this.animationClip.addTrack(track);
    this.animationClip.name = this.path;
    this.animationClip.duration = frames.length * ANIMATION_SPEED;
    this.animationClip.wrapMode = this.wrapMode;
  }
  run() {
    if (
      this.fsm.animationComponent?.defaultClip?.name === this.animationClip.name
    ) {
      return;
    }
    this.fsm.animationComponent.defaultClip = this.animationClip;
    this.fsm.animationComponent.play();
  }
}
