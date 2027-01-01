import * as migration_20261220_153637_initial from './20261220_153637_initial';
import * as migration_20261220_160402_social_media from './20261220_160402_social_media';
import * as migration_20270101_160920_media_objectkey from './20270101_160920_media_objectkey';

export const migrations = [
  {
    up: migration_20261220_153637_initial.up,
    down: migration_20261220_153637_initial.down,
    name: '20261220_153637_initial',
  },
  {
    up: migration_20261220_160402_social_media.up,
    down: migration_20261220_160402_social_media.down,
    name: '20261220_160402_social_media',
  },
  {
    up: migration_20270101_160920_media_objectkey.up,
    down: migration_20270101_160920_media_objectkey.down,
    name: '20270101_160920_media_objectkey'
  },
];
