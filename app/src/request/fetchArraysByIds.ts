import { LambdaError } from '#lambda/util/error.js';
import seine, { SeineResult } from 'la-seine';

/**
 *
 * @description
 * `/endpoint/{id}/subresource` 형태로 각 id 마다 배열을 반환하는 리소스를
 * 개별 조회한 뒤 하나의 배열로 합칩니다. (fetchByIdsSingle 은 id 당 단일 객체를
 * 반환하는 리소스용이고, 이건 id 당 배열을 반환하는 리소스용입니다.)
 *
 * 한 번에 너무 많은 요청을 동시에 보내지 않도록 chunkSize 단위로 나눠 보냅니다.
 */
export const fetchArraysByIds = async (
  endpoint: (id: number) => string,
  ids: readonly number[],
  chunkSize = 100,
): Promise<object[]> => {
  if (!ids.length) {
    return [];
  }

  const accObjects: object[] = [];

  for (let i = 0; i < ids.length; i += chunkSize) {
    const currIds = ids.slice(i, Math.min(ids.length, i + chunkSize));

    for (const id of currIds) {
      seine.addRequest(new URL(`https://api.intra.42.fr/v2/${endpoint(id)}`));
    }

    const seineResult: SeineResult = await seine.getResult();

    if (seineResult.status === 'fail') {
      throw new LambdaError(
        'fetchArraysByIds failed. url: ' +
          String(seineResult.failedRequests[0].url),
        seineResult.failedRequests,
      );
    }

    const bodies = await Promise.all(
      seineResult.responses.map(
        (response) => response.json() as Promise<object[]>,
      ),
    );

    bodies.forEach((body) => accObjects.push(...body));
  }

  return accObjects;
};
