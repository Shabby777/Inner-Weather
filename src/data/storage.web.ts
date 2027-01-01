import type { DataRepository } from './repository';
import { WebStorageRepository } from './webStorageRepository';

export const defaultRepository: DataRepository = new WebStorageRepository();
