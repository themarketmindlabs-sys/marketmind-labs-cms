import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Moves social links from Site settings (old "socials" list) to the new Social Media settings.
 *
 * Nothing is permanently deleted:
 *  1. Every existing row of the old list is first copied to "site_settings_socials_backup_20261220"
 *     (kept permanently, including platforms the new settings don't have, such as Behance or Threads).
 *  2. Facebook, Instagram, LinkedIn, X and YouTube URLs are carried over to the new settings and switched on.
 *     The website still checks each link and hides any that are not valid official profile links.
 *  3. Only then is the old list removed. `down` restores it from the backup.
 *
 * Take a database backup before deploying (see docs/SETUP-AND-DEPLOYMENT.md, section 9).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$
  BEGIN
    IF to_regclass('public.site_settings_socials') IS NOT NULL THEN
      CREATE TABLE IF NOT EXISTS "site_settings_socials_backup_20261220" (
        "_order" integer, "_parent_id" integer, "id" varchar, "platform" text, "url" varchar,
        "backed_up_at" timestamp with time zone DEFAULT now()
      );
      INSERT INTO "site_settings_socials_backup_20261220" ("_order", "_parent_id", "id", "platform", "url")
        SELECT o."_order", o."_parent_id", o."id", o."platform"::text, o."url"
        FROM "site_settings_socials" o
        WHERE NOT EXISTS (SELECT 1 FROM "site_settings_socials_backup_20261220" b WHERE b."id" = o."id");
    END IF;
  END $$;

  CREATE TABLE "social_media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"facebook_url" varchar,
  	"facebook_enabled" boolean DEFAULT false,
  	"instagram_url" varchar,
  	"instagram_enabled" boolean DEFAULT false,
  	"linkedin_url" varchar,
  	"linkedin_enabled" boolean DEFAULT false,
  	"x_url" varchar,
  	"x_enabled" boolean DEFAULT false,
  	"youtube_url" varchar,
  	"youtube_enabled" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );

  DO $$
  BEGIN
    IF to_regclass('public.site_settings_socials_backup_20261220') IS NOT NULL
       AND EXISTS (SELECT 1 FROM "site_settings_socials_backup_20261220" WHERE coalesce(trim("url"), '') <> '') THEN
      INSERT INTO "social_media" (
        "facebook_url", "facebook_enabled", "instagram_url", "instagram_enabled", "linkedin_url", "linkedin_enabled",
        "x_url", "x_enabled", "youtube_url", "youtube_enabled", "updated_at", "created_at")
      SELECT u.fb, u.fb IS NOT NULL, u.ig, u.ig IS NOT NULL, u.li, u.li IS NOT NULL,
             u.x, u.x IS NOT NULL, u.yt, u.yt IS NOT NULL, now(), now()
      FROM (
        SELECT
          (array_agg(trim("url") ORDER BY "_order") FILTER (WHERE "platform" = 'Facebook'  AND coalesce(trim("url"), '') <> ''))[1] AS fb,
          (array_agg(trim("url") ORDER BY "_order") FILTER (WHERE "platform" = 'Instagram' AND coalesce(trim("url"), '') <> ''))[1] AS ig,
          (array_agg(trim("url") ORDER BY "_order") FILTER (WHERE "platform" = 'LinkedIn'  AND coalesce(trim("url"), '') <> ''))[1] AS li,
          (array_agg(trim("url") ORDER BY "_order") FILTER (WHERE "platform" = 'X'         AND coalesce(trim("url"), '') <> ''))[1] AS x,
          (array_agg(trim("url") ORDER BY "_order") FILTER (WHERE "platform" = 'YouTube'   AND coalesce(trim("url"), '') <> ''))[1] AS yt
        FROM "site_settings_socials_backup_20261220"
      ) u;
    END IF;
  END $$;

  DROP TABLE IF EXISTS "site_settings_socials" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_site_settings_socials_platform";`)
}

/** Restores the old list from the backup (the backup table itself is kept) */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_site_settings_socials_platform" AS ENUM('Instagram', 'Facebook', 'LinkedIn', 'YouTube', 'X', 'Behance', 'Threads');
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_socials_platform" NOT NULL,
  	"url" varchar
  );
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");

  DO $$
  BEGIN
    IF to_regclass('public.site_settings_socials_backup_20261220') IS NOT NULL THEN
      INSERT INTO "site_settings_socials" ("_order", "_parent_id", "id", "platform", "url")
        SELECT b."_order", b."_parent_id", b."id", b."platform"::"enum_site_settings_socials_platform", b."url"
        FROM "site_settings_socials_backup_20261220" b
        WHERE EXISTS (SELECT 1 FROM "site_settings" s WHERE s."id" = b."_parent_id");
    END IF;
  END $$;

  DROP TABLE "social_media" CASCADE;`)
}
