import { titlesUserSchema } from '#lambda/titlesUser/api/titlesUser.schema.js';
import { parseFromDtoMany } from '#lambda/util/parseFromDto.js';
import { z } from 'zod';

export type TitlesUser = z.infer<typeof titlesUserSchema>;

/**
 *
 * @description
 * `/v2/titles_users` 목록 endpoint 는 필터를 지원하지 않아 42 네트워크 전체를
 * 매번 다시 받아와야 했습니다. 대신 유저별 endpoint(`/v2/users/{id}/titles_users`)로
 * 우리가 이미 알고 있는 유저 id만 조회하도록 바꿨습니다.
 */
const BY_USER_ID = (userId: number): string => `users/${userId}/titles_users`;

export const TITLES_USER_API = {
  BY_USER_ID,
} as const;

export const parseTitlesUsers = (dtos: object[]): TitlesUser[] =>
  parseFromDtoMany(dtos, titlesUserSchema, 'titles_users');
