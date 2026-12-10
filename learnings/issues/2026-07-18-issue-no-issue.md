# MissingCtor broke builds downstream

Started 2026-07-18, merged.

## What the issue was about

After a change in Checkstyle, the MissingCtor check started failing the build in a few tools that depend on Checkstyle. There wasn't an issue for it, I just fixed the builds with a temporary suppression.

## What I sent

- [checkstyle/contribution#1092](https://github.com/checkstyle/contribution/pull/1092): minor: suppress MissingCtor temporarily (merged 2026-07-18, 1 file)
- [checkstyle/contribution#1093](https://github.com/checkstyle/contribution/pull/1093): minor: suppress MissingCtor temporarily for releasenotes-builder (merged 2026-07-18, 1 file)
- [sevntu-checkstyle/sevntu.checkstyle#1183](https://github.com/sevntu-checkstyle/sevntu.checkstyle/pull/1183): minor: suppress MissingCtor temporarily (merged 2026-07-18, 1 file)

## How I worked it out

<div class="write-here"></div>

## What reviewers asked for

<div class="write-here"></div>

## What I learnt

<div class="write-here"></div>

## Questions I still have

<div class="write-here"></div>
