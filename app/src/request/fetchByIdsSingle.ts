import { LambdaError } from '#lambda/util/error.js';
import seine, { SeineResult } from 'la-seine';

/**
 *
 * @description
 * 목록 endpoint 에서 필터링이 지원되지 않는 리소스를 위해, `/endpoint/{id}` 형태로 하나씩
 * 개별 조회합니다. (fetchByIds 와 달리 X-Total 페이지네이션이 없는 단건 조회용입니다.)
 */
export const fetchByIdsSingle = async (
  endpoint: string,
  ids: readonly number[],
): Promise<object[]> => {
  if (!ids.length) {
    throw new LambdaError('empty id array');
  }

  for (const id of ids) {
    seine.addRequest(new URL(`https://api.intra.42.fr/v2/${endpoint}/${id}`));
  }

  const seineResult: SeineResult = await seine.getResult();

  if (seineResult.status === 'fail') {
    throw new LambdaError(
      'fetchByIdsSingle failed. url: ' +
        String(seineResult.failedRequests[0].url),
      seineResult.failedRequests,
    );
  }

  return await Promise.all(
    seineResult.responses.map((response) => response.json() as Promise<object>),
  );
};
