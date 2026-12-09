import { CURSUS_USER_COLLECTION } from '#lambda/cursusUser/cursusUser.js';
import type { LambdaMongo } from '#lambda/mongodb/mongodb.js';
import { LogAsyncEstimatedTime, UpdateAction } from '#lambda/util/decorator.js';
import {
  PROMO_NAME_OVERRIDES,
  PROMO_NOISE_THRESHOLD,
} from './promoNameOverrides.js';

export const PROMO_COLLECTION = 'promos';

type PromoGroup = {
  beginAt: Date;
  userCount: number;
};

// eslint-disable-next-line
export class PromoUpdator {
  /**
   *
   * @description
   * 42 API 에는 기수(promo) 개념이 따로 존재하지 않아, 이미 수집된 cursus_users 의
   * beginAt 을 주 단위로 묶어 기수를 추정합니다. 42 API 요청이 필요 없는 순수 로컬
   * 집계이므로 rate limit 예산을 소모하지 않습니다.
   */
  static async update(mongo: LambdaMongo): Promise<void> {
    await this.updateAll(mongo);
  }

  @UpdateAction
  @LogAsyncEstimatedTime
  private static async updateAll(mongo: LambdaMongo): Promise<void> {
    const groups = await mongo
      .db()
      .collection(CURSUS_USER_COLLECTION)
      .aggregate<PromoGroup>([
        { $match: { beginAt: { $ne: null } } },
        {
          $group: {
            _id: {
              $dateTrunc: {
                date: '$beginAt',
                unit: 'week',
                startOfWeek: 'monday',
              },
            },
            userCount: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            beginAt: '$_id',
            userCount: 1,
          },
        },
      ])
      .toArray();

    const realGroups = groups.filter(
      (group) => group.userCount > PROMO_NOISE_THRESHOLD,
    );

    const promos = realGroups.map((group, index) => {
      const dateKey = group.beginAt.toISOString().slice(0, 10);

      return {
        promo: index + 1,
        name: PROMO_NAME_OVERRIDES[dateKey] ?? `${index + 1}기`,
        beginAt: group.beginAt,
        userCount: group.userCount,
      };
    });

    await mongo.db().collection(PROMO_COLLECTION).deleteMany({});

    if (promos.length) {
      await mongo.db().collection(PROMO_COLLECTION).insertMany(promos);
    }
  }
}
