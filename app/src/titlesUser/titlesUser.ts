import { getStudentIds } from '#lambda/cursusUser/cursusUser.js';
import { LambdaMongo } from '#lambda/mongodb/mongodb.js';
import { fetchArraysByIds } from '#lambda/request/fetchArraysByIds.js';
import {
  TITLES_USER_API,
  TitlesUser,
  parseTitlesUsers,
} from '#lambda/titlesUser/api/titlesUser.api.js';
import {
  FetchApiAction,
  LogAsyncEstimatedTime,
  UpdateAction,
} from '#lambda/util/decorator.js';

export const TITLES_USER_COLLECTION = 'titles_users';

// eslint-disable-next-line
export class TitlesUserUpdator {
  /**
   *
   * @description
   * @see updateAll   A: 우리가 이미 알고 있는(cursus_users) 유저들의 titlesUser
   *
   * 예전엔 `/v2/titles_users` 목록 endpoint(필터 불가)로 42 네트워크 전체를 매번
   * 새로 받아와야 해서, 네트워크가 커질수록 선형적으로 느려지는 문제가 있었습니다.
   * 대신 유저별 endpoint(`/v2/users/{id}/titles_users`)로 우리가 이미 아는
   * 유저 id만 조회하도록 바꿔서, 소요 시간이 42 전체 규모가 아니라 우리 캠퍼스
   * 인원 수에만 비례하도록 했습니다.
   */
  static async update(mongo: LambdaMongo): Promise<void> {
    await TitlesUserUpdator.updateAll(mongo);
  }

  @UpdateAction
  @LogAsyncEstimatedTime
  private static async updateAll(mongo: LambdaMongo): Promise<void> {
    const studentIds = await getStudentIds(mongo);
    const titlesUsers = await TitlesUserUpdator.fetchByUserIds(studentIds);

    await mongo.upsertManyById(TITLES_USER_COLLECTION, titlesUsers);
  }

  @FetchApiAction
  private static async fetchByUserIds(
    userIds: number[],
  ): Promise<TitlesUser[]> {
    const titlesUserDtos = await fetchArraysByIds(
      TITLES_USER_API.BY_USER_ID,
      userIds,
    );

    return parseTitlesUsers(titlesUserDtos);
  }
}
