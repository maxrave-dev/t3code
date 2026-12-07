import { ChevronRightIcon, FolderGit2Icon, GitBranchIcon, MonitorIcon } from "lucide-react";
import { T, useGT } from "gt-react";
import { memo, type ReactNode } from "react";

import { cn } from "~/lib/utils";
import { PullRequestGlyph } from "../pullRequest/pullRequestIcons";
import { worktreeDisplayName } from "./worktreeGroups";

/** The divider above each row after a worktree's first, inset to start at the row's title. */
export const SIDEBAR_TREE_ROW_DIVIDER =
  "relative not-first:before:absolute not-first:before:start-6 not-first:before:end-2.5 not-first:before:top-0 not-first:before:h-px not-first:before:bg-sidebar-border";

/** A stable hue per machine, so a glance at the chip tells where a worktree runs. */
function environmentHue(key: string): number {
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
  }
  return hash % 360;
}

/**
 * One checkout inside a project folder: its header, then the threads that run in it. The open
 * worktree lifts into a card, drawn as one element so its shadow wraps header and rows together.
 */
export const SidebarWorktreeGroup = memo(function SidebarWorktreeGroup(props: {
  worktreePath: string | null;
  branch: string | null;
  pullRequestNumber: number | null;
  environmentKey: string;
  environmentLabel: string | null;
  active: boolean;
  /** Draws the divider above every worktree after a project's first. */
  divided: boolean;
  children: ReactNode;
}) {
  const isPrimary = props.worktreePath === null;
  const name = props.worktreePath === null ? props.branch : worktreeDisplayName(props.worktreePath);
  const Icon = isPrimary ? GitBranchIcon : FolderGit2Icon;
  const hue = environmentHue(props.environmentKey);
  return (
    <li
      data-testid="sidebar-worktree"
      className={cn("ms-4 list-none py-1", props.divided && "border-t border-sidebar-border")}
    >
      <div
        className={cn(
          "rounded-t-lg px-2 pt-1.5 pb-1.5",
          props.active && "border-x border-t border-sidebar-border bg-sidebar-card",
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-sidebar-foreground">
          <Icon aria-hidden className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
          <span className="min-w-0 truncate">{name ?? <T>Local checkout</T>}</span>
          {isPrimary ? (
            <span className="shrink-0 rounded-sm bg-sidebar-foreground/8 px-1 text-3xs font-medium text-sidebar-muted-foreground">
              <T>primary</T>
            </span>
          ) : null}
          {props.pullRequestNumber !== null ? (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-2xs font-medium text-sidebar-muted-foreground">
              <PullRequestGlyph.pullRequest aria-hidden className="size-3" />#
              {props.pullRequestNumber}
            </span>
          ) : null}
        </div>
        {props.environmentLabel !== null || (!isPrimary && props.branch !== null) ? (
          <div className="mt-1 flex min-w-0 items-center gap-1.5 ps-5 text-2xs text-sidebar-muted-foreground">
            {props.environmentLabel !== null ? (
              <span
                className="inline-flex min-w-0 shrink-0 items-center gap-1 rounded-md px-1.5 py-px text-sidebar-foreground/85"
                style={{
                  backgroundColor: `oklch(0.62 0.13 ${hue} / 0.18)`,
                  boxShadow: `inset 0 0 0 1px oklch(0.62 0.13 ${hue} / 0.32)`,
                }}
              >
                <MonitorIcon aria-hidden className="size-2.5 shrink-0" />
                <span className="truncate">{props.environmentLabel}</span>
              </span>
            ) : null}
            {!isPrimary && props.branch !== null ? (
              <span className="min-w-0 truncate font-mono">{props.branch}</span>
            ) : null}
          </div>
        ) : null}
      </div>
      <ul
        className={cn(
          "flex flex-col",
          props.active && "rounded-b-lg border border-sidebar-border bg-sidebar-card",
        )}
      >
        {props.children}
      </ul>
    </li>
  );
});

/** Folds a worktree's settled threads under one dim row; Orca's sleeping worktrees read the same. */
export const SidebarSettledToggle = memo(function SidebarSettledToggle(props: {
  count: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const gt = useGT();
  return (
    // A fold header, not a row: no divider above it, and none above the first row it opens.
    <li className="list-none [&+li]:before:hidden">
      <button
        type="button"
        aria-expanded={props.expanded}
        onClick={props.onToggle}
        className="flex h-6 w-full cursor-pointer items-center gap-1 rounded-md px-2.5 text-start text-2xs text-sidebar-muted-foreground outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <ChevronRightIcon
          aria-hidden
          className={cn("size-3 shrink-0 transition-transform", props.expanded && "rotate-90")}
        />
        {gt("{count} settled", {
          count: props.count,
          $context: "sidebar row folding a worktree's settled threads",
        })}
      </button>
    </li>
  );
});
