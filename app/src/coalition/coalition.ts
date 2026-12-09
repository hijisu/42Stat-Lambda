import type { LambdaMongo } from '#lambda/mongodb/mongodb.js';
import { fetchByIdsSingle } from '#lambda/request/fetchByIdsSingle.js';
import {
  FetchApiAction,
  LogAsyncEstimatedTime,
  UpdateAction,
} from '#lambda/util/decorator.js';
import {
  COALITION_EP,
  SEOUL_COALITION_IDS,
  parseCoalitions,
  type Coalition,
} from './api/coalition.api.js';

export const COALITION_COLLECTION = 'coalitions';

// eslint-disable-next-line
export class CoalitionUpdator {
  /**
   *
   * @description
   * 코알리숑 자체 정보(이름, 색상 등)는 잘 바뀌지 않으므로 매 실행마다 4개를 통째로 갱신합니다.
   */
  static async update(mongo: LambdaMongo): Promise<void> {
    await this.updateAll(mongo);
  }

  @UpdateAction
  @LogAsyncEstimatedTime
  private static async updateAll(mongo: LambdaMongo): Promise<void> {
    const coalitions = await this.fetchAll();

    await mongo.deleteMany(COALITION_COLLECTION);
    await mongo.upsertManyById(COALITION_COLLECTION, coalitions);
  }

  @FetchApiAction
  private static async fetchAll(): Promise<Coalition[]> {
    const coalitionDtos = await fetchByIdsSingle(
      COALITION_EP,
      SEOUL_COALITION_IDS,
    );

    return parseCoalitions(coalitionDtos);
  }
}
