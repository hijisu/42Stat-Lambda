import { FT_CURSUS_ID } from '#lambda/cursusUser/api/cursusUser.api.js';

/**
 *
 * @description
 * 경험치 -> 레벨 환산표는 42 네트워크 전역에서 cursus(42cursus, id=21) 단위로 공유되는
 * 값이라 캠퍼스와 무관합니다. `/v2/cursus/21/levels` API 가 학생 계정 권한으로는 403이라
 * 직접 수집이 불가능해서, 42 커뮤니티에 공개된 값(42.tbailleu.dev XP Calculator 소스)을
 * 그대로 정적 시드로 사용합니다.
 *
 * index === lvl, value === 해당 레벨 도달에 필요한 누적 경험치(xp)
 */
const XP_BY_LEVEL = [
  0, 462, 2688, 5885, 11777, 29217, 46255, 63559, 74340, 85483, 95000, 105630,
  124446, 145782, 169932, 197316, 228354, 263508, 303366, 348516, 399672,
  457632, 523320, 597786, 682164, 777756, 886074, 1008798, 1147902, 1305486,
  1484070,
] as const;

export const LEVEL_SEED_DATA = XP_BY_LEVEL.map((xp, lvl) => ({
  id: 620 - lvl,
  lvl,
  xp,
  cursusId: FT_CURSUS_ID,
}));
