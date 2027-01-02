import { describe, expect, it } from "vitest";
import { acceptedPublicKey, publicKeysFromEnvironment } from "../../supabase/functions/player-auth/publicKeys";

describe("player-auth public key validation", () => {
  const allowed = publicKeysFromEnvironment(
    JSON.stringify({ default: "test-public-current", secondary: "test-public-secondary" }),
    "test-public-legacy",
  );
  it("accepts the legacy public key alongside the current key", () => {
    expect(acceptedPublicKey("test-public-legacy", allowed)).toBe("test-public-legacy");
  });
  it("accepts every named public key, not only the default", () => {
    expect(acceptedPublicKey("test-public-secondary", allowed)).toBe("test-public-secondary");
    expect(acceptedPublicKey("test-public-current", allowed)).toBe("test-public-current");
  });
  it("rejects missing and unregistered keys", () => {
    expect(acceptedPublicKey(null, allowed)).toBeNull();
    expect(acceptedPublicKey("test-unregistered", allowed)).toBeNull();
    expect(acceptedPublicKey("", allowed)).toBeNull();
  });
  it("ignores empty or malformed maps and normalizes whitespace", () => {
    const keys = publicKeysFromEnvironment('{"default":null,"other":42}', "  test-public-legacy  ", undefined);
    expect(keys).toEqual(["test-public-legacy"]);
    expect(acceptedPublicKey(" test-public-legacy ", keys)).toBe("test-public-legacy");
    expect(acceptedPublicKey("test-public-legacy", [])).toBeNull();
  });
});