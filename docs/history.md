# DraftWise project history

I built the [writing API](../writing-api/) for a Shortcut that turned a rough
message into a polished draft. I retired the standalone service in December
2026 when everyday editing tools covered that workflow. One question remained.
What happens when an edit reads better but changes a commitment?

The [rewrite fidelity pilot](../evaluation/) tests how well reviewers catch
such changes. The original study commits, including the
[preregistered scoring plan](https://github.com/HAIXIN-ZHANG/DraftWise/commit/e8ee62631a09cab94931a2bd6f41815aa79a440d),
remain in this repository under their original IDs. The optional
[natural-frequency protocol](../natural/PROTOCOL.md) remains separate.

## Source history

This repository was renamed from `rewrite-fidelity-eval`. The five commits
from the main branch of the [archived API](https://github.com/HAIXIN-ZHANG/DraftWise-AI) were imported under
`writing-api/`. The import preserves file contents, commit order, names and dates.
It omits the old deployment workflow and server templates, uses a personal
email for author and committer, and removes one obsolete CI skip marker.
The archived repository retains the original hashes.

| Archived API | Imported API |
|---|---|
| [65333b3e](https://github.com/HAIXIN-ZHANG/DraftWise-AI/commit/65333b3e347dfafe7919bdb23af17d0047761bce) | [033ed32c](https://github.com/HAIXIN-ZHANG/DraftWise/commit/033ed32c42aab09537c31d65a0ed5b7f0dfd58f4) |
| [a38dba93](https://github.com/HAIXIN-ZHANG/DraftWise-AI/commit/a38dba93177be5279464e377fe761d5215aaaab9) | [1af5634f](https://github.com/HAIXIN-ZHANG/DraftWise/commit/1af5634fd2b5d58537157a5bf36b41715ad1262c) |
| [d38d0860](https://github.com/HAIXIN-ZHANG/DraftWise-AI/commit/d38d0860f13dd75482f0140695afab0dfb536ae3) | [86d6db53](https://github.com/HAIXIN-ZHANG/DraftWise/commit/86d6db53fdb55561d144b92014731e5fbd3e72b4) |
| [e1ee70b0](https://github.com/HAIXIN-ZHANG/DraftWise-AI/commit/e1ee70b023ccd9bb814d88d8ac000beb38a5d1ae) | [e9034f02](https://github.com/HAIXIN-ZHANG/DraftWise/commit/e9034f020b51d79df9f65e24fe1ffa0a92d92dd1) |
| [240a57c3](https://github.com/HAIXIN-ZHANG/DraftWise-AI/commit/240a57c3906436c400c95b0f4098bfb633fbd422) | [ca8875b6](https://github.com/HAIXIN-ZHANG/DraftWise/commit/ca8875b68c74af5b2f39caf85df36c08baf408cc) |

The main entry point now compares literal details locally and offers a separate review prompt. Saved replies preserve the original pilot. The [drift study](../evaluation/drift-v2/PROTOCOL.md) measures future drafts separately.

Push and pull-request checks test both paths and build the API and site. Only the manually triggered Pages workflow can publish the static site from main. The writing API has no deployment workflow.
