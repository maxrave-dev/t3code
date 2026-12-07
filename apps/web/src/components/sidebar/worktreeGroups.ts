import type { ThreadLinkedPullRequest } from "@t3tools/contracts";

interface WorktreeGroupThread {
  readonly environmentId: string;
  readonly worktreePath: string | null;
  readonly branch: string | null;
  readonly branchPullRequest?: ThreadLinkedPullRequest | null | undefined;
}

export interface SidebarWorktreeGroup<T extends WorktreeGroupThread> {
  key: string;
  environmentId: T["environmentId"];
  /** Null for the project's own checkout. */
  worktreePath: string | null;
  branch: string | null;
  pullRequest: ThreadLinkedPullRequest | null;
  threads: T[];
}

/** Splits a project folder's threads by checkout, keeping first-seen order for groups and threads. */
export function groupThreadsByWorktree<T extends WorktreeGroupThread>(
  threads: readonly T[],
): SidebarWorktreeGroup<T>[] {
  const groups = new Map<string, SidebarWorktreeGroup<T>>();
  for (const thread of threads) {
    const worktreePath = thread.worktreePath?.trim() || null;
    const key = `${thread.environmentId}:${worktreePath ?? ""}`;
    let group = groups.get(key);
    if (group === undefined) {
      group = {
        key,
        environmentId: thread.environmentId,
        worktreePath,
        branch: thread.branch,
        pullRequest: null,
        threads: [],
      };
      groups.set(key, group);
    }
    group.branch ??= thread.branch;
    group.pullRequest ??= thread.branchPullRequest ?? null;
    group.threads.push(thread);
  }
  return [...groups.values()];
}

/** A worktree is named by its folder, as `git worktree list` shows it. */
export function worktreeDisplayName(worktreePath: string): string {
  const segments = worktreePath.split(/[\\/]+/).filter((segment) => segment.length > 0);
  return segments.at(-1) ?? worktreePath;
}
