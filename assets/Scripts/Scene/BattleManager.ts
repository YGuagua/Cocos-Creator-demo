import { _decorator, Component, director, Node } from "cc";
import { TileMapManager } from "../Tile/TileMapManager";
import { createUINode } from "../../Utils";
import DataManager, { IRecord } from "../../Runtime/DataManager";
import Levels, { ILevel } from "../../Levels";
import { TILE_HEIGHT, TILE_WIDTH, TileManager } from "../Tile/TileManager";
import EventManager from "../../Runtime/EventManager";
import {
  DIRECTION_ENUM,
  ENTITY_STATE_ENUM,
  ENTITY_TYPE_ENUM,
  EVENT_ENUM,
  SCENE_ENUM,
  TILE_TYPE_ENUM,
} from "../../Enums";
import { PlayerManager } from "../Player/PlayerManager";
import { WoodenSkeletonManager } from "../WoodenSkeleton/WoodenSkeletonManager";
import { IronSkeletonManager } from "../IronSkeleton/IronSkeletonManager";
import { DoorManager } from "../Door/DoorManager";
import { BurstManager } from "../Burst/BurstManager";
import { SpikesManager } from "../Spikes/SpikesManager";
import FaderManager from "../../Runtime/FaderManager";
const { ccclass } = _decorator;

@ccclass("BattleManager")
export class BattleManager extends Component {
  level: ILevel;
  stage: Node;
  private inited = false;

  private cloneMapInfo(mapInfo: ILevel["mapInfo"]) {
    return mapInfo.map((column) => column.map((tile) => ({ ...tile })));
  }

  private markBurstTile(x: number, y: number) {
    const mapTile = DataManager.Instance.mapInfo?.[x]?.[y];
    if (mapTile) {
      mapTile.src = null;
      mapTile.type = TILE_TYPE_ENUM.BURST;
    }

    let tile = DataManager.Instance.tileInfo?.[x]?.[y];
    if (!tile) {
      const node = createUINode();
      node.setParent(this.stage);
      node.setSiblingIndex(0);
      tile = node.addComponent(TileManager);
      tile.init(TILE_TYPE_ENUM.BURST, null, x, y);
      if (!DataManager.Instance.tileInfo[x]) {
        DataManager.Instance.tileInfo[x] = [];
      }
      DataManager.Instance.tileInfo[x][y] = tile;
      return;
    }

    tile.type = TILE_TYPE_ENUM.BURST;
    tile.moveable = true;
    tile.turnable = true;
  }

  onLoad() {
    DataManager.Instance.levelIndex = 1;
    EventManager.Instance.on(EVENT_ENUM.NEXT_LEVEL, this.nextLevel, this);
    EventManager.Instance.on(
      EVENT_ENUM.PLAYER_MOVE_END,
      this.checkArrived,
      this
    );
    EventManager.Instance.on(EVENT_ENUM.RECORD_STEP, this.record, this);
    EventManager.Instance.on(EVENT_ENUM.REVOKE_STEP, this.revoke, this);
    EventManager.Instance.on(EVENT_ENUM.RESTART_LEVEL, this.initLevel, this);
    EventManager.Instance.on(EVENT_ENUM.OUT_BATTLE, this.outBattle, this);
  }

  onDestroy() {
    EventManager.Instance.off(EVENT_ENUM.NEXT_LEVEL, this.nextLevel);
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.checkArrived);
    EventManager.Instance.off(EVENT_ENUM.RECORD_STEP, this.record);
    EventManager.Instance.off(EVENT_ENUM.REVOKE_STEP, this.revoke);
    EventManager.Instance.off(EVENT_ENUM.RESTART_LEVEL, this.initLevel);
    EventManager.Instance.off(EVENT_ENUM.OUT_BATTLE, this.outBattle);
  }

  start() {
    this.initLevel();
  }
  async initLevel() {
    const level = Levels[`Level${DataManager.Instance.levelIndex}`];
    if (level) {
      if (this.inited) {
        await FaderManager.Instance.fadeIn();
      } else {
        await FaderManager.Instance.mask();
      }

      this.clearLevel();
      this.level = level;

      DataManager.Instance.mapInfo = this.cloneMapInfo(this.level.mapInfo);
      DataManager.Instance.mapRowCount = DataManager.Instance.mapInfo.length || 0;
      DataManager.Instance.mapColumnCount =
        DataManager.Instance.mapInfo[0].length || 0;

      await this.generateStage();
      await this.generateTileMap();
      await this.generateBursts();
      await this.generateSpikes();
      await this.generateDoor();
      await this.generateEnemies();
      await this.generatePlayer();

      await FaderManager.Instance.fadeOut();
      this.inited = true;
      DataManager.Instance.player?.node.setSiblingIndex(
        this.stage.children.length - 1
      );
    } else {
      this.outBattle();
    }
  }

  async outBattle() {
    await FaderManager.Instance.fadeIn();
    director.loadScene(SCENE_ENUM.Start);
  }

  nextLevel() {
    const nextLevelIndex = DataManager.Instance.levelIndex + 1;
    const nextLevel = Levels[`Level${nextLevelIndex}`];

    if (!nextLevel) {
      return;
    }

    DataManager.Instance.levelIndex = nextLevelIndex;
    this.initLevel();
  }

  clearLevel() {
    if (this.stage && this.stage.isValid) {
      this.stage.destroyAllChildren();
    }
    DataManager.Instance.reset();
  }
  generateStage() {
    this.stage = createUINode();
    this.stage.setParent(this.node);
    const fader = FaderManager.Instance.fader.node;

    if (fader.parent === this.node) {
      this.stage.setSiblingIndex(Math.max(0, fader.getSiblingIndex()));
      fader.setSiblingIndex(this.node.children.length - 1);
    }
  }

  async generateTileMap() {
    const tileMap = createUINode();
    tileMap.setParent(this.stage);
    const tileMapManager = tileMap.addComponent(TileMapManager);
    await tileMapManager.init();

    this.adaptPos();
  }

  async generateBursts() {
    const promise = [];
    for (let i = 0; i < this.level.bursts.length; i++) {
      const burst = this.level.bursts[i];
      this.markBurstTile(burst.x, burst.y);
      const node = createUINode();
      node.setParent(this.stage);
      const burstManager = node.addComponent(BurstManager);
      promise.push(burstManager.init(burst));
      DataManager.Instance.bursts.push(burstManager);
    }

    await Promise.all(promise);
  }

  async generateDoor() {
    const door = createUINode();
    door.setParent(this.stage);
    const doorManager = door.addComponent(DoorManager);
    await doorManager.init(this.level.door);
    DataManager.Instance.door = doorManager;
  }

  async generatePlayer() {
    const player = createUINode();
    player.setParent(this.stage);
    const playerManager = player.addComponent(PlayerManager);
    await playerManager.init(this.level.player);
    DataManager.Instance.player = playerManager;
    EventManager.Instance.emit(EVENT_ENUM.PLAYER_BORN, true);
  }

  async generateEnemies() {
    const promise = [];
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i];
      const node = createUINode();
      node.setParent(this.stage);
      const Manager =
        enemy.type === ENTITY_TYPE_ENUM.WOODENSKELETON
          ? WoodenSkeletonManager
          : IronSkeletonManager;
      const manager = node.addComponent(Manager);
      promise.push(manager.init(enemy));
      DataManager.Instance.enemies.push(manager);
    }

    await Promise.all(promise);
  }

  async generateSpikes() {
    const promise = [];
    for (let i = 0; i < this.level.spikes.length; i++) {
      const spikes = this.level.spikes[i];
      const node = createUINode();
      node.setParent(this.stage);
      const spikesManager = node.addComponent(SpikesManager);
      promise.push(spikesManager.init(spikes));
      DataManager.Instance.spikes.push(spikesManager);
    }

    await Promise.all(promise);
  }

  checkArrived() {
    const player = DataManager.Instance.player;
    const door = DataManager.Instance.door;

    if (!player || !door) {
      return;
    }

    const { x: playerX, y: playerY } = player;
    const { x: doorX, y: doorY, state: doorState } = door;
    if (
      playerX === doorX &&
      playerY === doorY &&
      doorState === ENTITY_STATE_ENUM.DEATH
    ) {
      this.nextLevel();
    }
  }

  adaptPos() {
    const { mapRowCount, mapColumnCount } = DataManager.Instance;
    const disX = (TILE_WIDTH * mapRowCount) / 2;
    const disY = (TILE_HEIGHT * mapColumnCount) / 2 + 80;

    this.stage.setPosition(-disX, disY);
  }

  record() {
    const player = DataManager.Instance.player;
    const door = DataManager.Instance.door;
    if (!player || !door) {
      return;
    }

    const item: IRecord = {
      player: {
        x: player.x,
        y: player.y,
        direction: player.direction,
        state:
          player.state === ENTITY_STATE_ENUM.IDLE ||
          player.state === ENTITY_STATE_ENUM.DEATH ||
          player.state === ENTITY_STATE_ENUM.AIRDEATH
            ? player.state
            : ENTITY_STATE_ENUM.IDLE,
        type: player.type,
      },
      door: {
        x: door.x,
        y: door.y,
        direction: door.direction,
        state: door.state,
        type: door.type,
      },
      enemies: DataManager.Instance.enemies.map(
        ({ x, y, direction, state, type }) => ({
          x,
          y,
          direction,
          state,
          type,
        })
      ),
      bursts: DataManager.Instance.bursts.map(
        ({ x, y, direction, state, type }) => ({
          x,
          y,
          direction,
          state,
          type,
        })
      ),
      spikes: DataManager.Instance.spikes.map(({ x, y, count, type }) => ({
        x,
        y,
        count,
        type,
      })),
    };
    DataManager.Instance.records.push(item);
  }

  revoke() {
    const item = DataManager.Instance.records.pop();
    if (item) {
      DataManager.Instance.player.x = DataManager.Instance.player.targetX =
        item.player.x;
      DataManager.Instance.player.y = DataManager.Instance.player.targetY =
        item.player.y;
      DataManager.Instance.player.direction = item.player.direction;
      DataManager.Instance.player.state = item.player.state;
      DataManager.Instance.player.resetAfterRevoke();

      DataManager.Instance.door.x = item.door.x;
      DataManager.Instance.door.y = item.door.y;
      DataManager.Instance.door.direction = item.door.direction;
      DataManager.Instance.door.state = item.door.state;

      for (let i = 0; i < DataManager.Instance.enemies.length; i++) {
        const enemy = item.enemies[i];
        if (!enemy) {
          continue;
        }
        DataManager.Instance.enemies[i].x = enemy.x;
        DataManager.Instance.enemies[i].y = enemy.y;
        DataManager.Instance.enemies[i].direction = enemy.direction;
        DataManager.Instance.enemies[i].state = enemy.state;
      }

      for (let i = 0; i < DataManager.Instance.bursts.length; i++) {
        const burst = item.bursts[i];
        if (!burst) {
          continue;
        }
        DataManager.Instance.bursts[i].x = burst.x;
        DataManager.Instance.bursts[i].y = burst.y;
        DataManager.Instance.bursts[i].direction = burst.direction;
        DataManager.Instance.bursts[i].state = burst.state;
        DataManager.Instance.bursts[i].syncAfterRevoke();
      }

      for (let i = 0; i < DataManager.Instance.spikes.length; i++) {
        const one = item.spikes[i];
        if (!one) {
          continue;
        }
        DataManager.Instance.spikes[i].x = one.x;
        DataManager.Instance.spikes[i].y = one.y;
        DataManager.Instance.spikes[i].count = one.count;
        DataManager.Instance.spikes[i].type = one.type;
      }
    }
  }
}
