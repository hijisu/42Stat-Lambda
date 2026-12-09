import { z } from 'zod';
import { coalitionSchema, coalitionSchema_ } from './coalition.schema.js';
import { parseFromDtoMany } from '#lambda/util/parseFromDto.js';

export const SEOUL_COALITION_IDS = [454, 455, 456, 457] as const;

export type Coalition = z.infer<typeof coalitionSchema>;

export const COALITION_EP = 'coalitions';

export const parseCoalitions = (dtos: object[]): Coalition[] =>
  parseFromDtoMany(dtos, coalitionSchema_, 'coalitions');
