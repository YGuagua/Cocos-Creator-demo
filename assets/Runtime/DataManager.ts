import { EnemyManager } from "../Base/EnemyManager";
import Singleton from "../Base/Singleton";
import { IEntity, ISpikes, ITile } from "../Levels";
import { DoorManager } from "../Scripts/Door/DoorManager";
import { BurstManager } from "../Scripts/Burst/BurstManager";
import { PlayerManager } from "../Scripts/Player/PlayerManager";
import { TileManager } from "../Scripts/Tile/TileManager";
import { SpikesManager } from "../Scripts/Spikes/SpikesManager";

export interface IRecordEntity extends IEntity {}

export interface IRecordSpikes extends ISpikes {}

export interface IRecord {
  player: IRecordEntity;
  door: IRecordEntity;
  enemies: IRecordEntity[];
  bursts: IRecordEntity[];
  spikes: IRecordSpikes[];
}

export default class DataManager extends Singleton {
  static get Instance() {
    return super.GetInstance<DataManager>();
  }
  mapInfo: Array<Array<ITile>>;
  tileInfo: Array<Array<TileManager>>;
  mapRowCount: number = 0;
  mapColumnCount: number = 0;
  levelIndex: number = 1;
  player: PlayerManager;
  door: DoorManager;
  enemies: Array<EnemyManager> = [];
  bursts: Array<BurstManager> = [];
  spikes: Array<SpikesManager> = [];
  records: IRecord[] = [];

  reset() {
    this.mapInfo = [];
    this.tileInfo = [];
    this.player = null;
    this.door = null;
    this.enemies = [];
    this.bursts = [];
    this.spikes = [];
    this.records = [];
    this.mapRowCount = 0;
    this.mapColumnCount = 0;
  }
}
