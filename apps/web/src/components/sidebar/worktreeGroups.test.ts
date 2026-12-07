import { describe, expect, it } from "vite-plus/test";

import { groupThreadsByWorktree, worktreeDisplayName } from "./worktreeGroups";

const thread = (
  id: string,
  environmentId: string,
  worktreePath: string | null,
  branch: string,
) => ({
  id,
  environmentId,
  worktreePath,
  branch,
});

describe("groupThreadsByWorktree", () => {
  it("groups by environment and checkout in first-seen order", () => {
    const groups = groupThreadsByWorktree([
      thread("a", "mac", "/repo/.t3/worktrees/rust-port", "feat/rust-port"),
      thread("b", "mac", null, "main"),
      thread("c", "mac", "/repo/.t3/worktrees/rust-port", "feat/rust-port"),
      thread("d", "linux", null, "main"),
      thread("e", "mac", "  ", "main"),
    ]);
    expect(groups.map((group) => [group.key, group.threads.map((t) => t.id)])).toEqual([
      ["mac:/repo/.t3/worktrees/rust-port", ["a", "c"]],
      ["mac:", ["b", "e"]],
      ["linux:", ["d"]],
    ]);
  });

  it("names a worktree by its folder", () => {
    expect(worktreeDisplayName("/repo/.t3/worktrees/rust-port/")).toBe("rust-port");
    expect(worktreeDisplayName("C:\\repo\\worktrees\\fix-ci")).toBe("fix-ci");
  });
});
