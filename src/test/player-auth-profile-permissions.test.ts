import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("player-auth profile permissions", () => {
  for (const script of ["SUPABASE_PROFILE_SETUP.sql", "SUPABASE_USERNAME_ACCOUNTS_SETUP.sql"]) {
    it(`${script} grants the account server profile access without public access`, () => {
      const sql = readFileSync(script, "utf8")
        .replace(/--[^\n]*/g, "");
      expect(sql).toMatch(/grant\s+all\s+on\s+table\s+public\.player_profiles\s+to\s+service_role\s*;/i);
      const grants = sql.match(/grant\b[^;]*;/gi) ?? [];
      expect(grants.filter((grant) => /\bplayer_profiles\b/i.test(grant) && /\banon\b/i.test(grant))).toEqual([]);
    });
  }
});