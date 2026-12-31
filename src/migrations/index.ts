import * as migration_20261220_153637_initial from './20261220_153637_initial';
import * as migration_20261220_160402_social_media from './20261220_160402_social_media';

export const migrations = [
  {
    up: migration_20261220_153637_initial.up,
    down: migration_20261220_153637_initial.down,
    name: '20261220_153637_initial',
  },
  {
    up: migration_20261220_160402_social_media.up,
    down: migration_20261220_160402_social_media.down,
    name: '20261220_160402_social_media'
  },
];
