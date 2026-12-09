import type { LambdaMongo } from '#lambda/mongodb/mongodb.js';
import { LogAsyncEstimatedTime, UpdateAction } from '#lambda/util/decorator.js';
import { LEVEL_SEED_DATA } from './levelSeedData.js';

export const LEVEL_COLLECTION = 'levels';

// eslint-disable-next-line
export class LevelUpdator {
  /**
   *
   * @description
   * 경험치 -> 레벨 환산표는 42 네트워크 전역 공용 값이라 API 호출 없이 정적 시드로
   * 채웁니다. (`/v2/cursus/21/levels` 는 학생 계정 권한으로 403이라 직접 수집 불가)
   */
  static async update(mongo: LambdaMongo): Promise<void> {
    await this.updateAll(mongo);
  }

  @UpdateAction
  @LogAsyncEstimatedTime
  private static async updateAll(mongo: LambdaMongo): Promise<void> {
    await mongo.db().collection(LEVEL_COLLECTION).deleteMany({});
    await mongo.db().collection(LEVEL_COLLECTION).insertMany(LEVEL_SEED_DATA);
  }
}
