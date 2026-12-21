# Blind check-prompt runs

On 2026-12-20 UTC, 33 fresh Codex sessions checked 33 fictional pilot pairs. First and last launch times were 15:37:27 and 15:38:44 UTC. The [plan](../../../prompts/CHECK-PROMPT.md#validation-plan) was committed at `e8ee62631a09cab94931a2bd6f41815aa79a440d` before any run.

- Codex CLI 0.177.3, model `gpt-6-sol`, OpenAI provider, medium reasoning effort, no reasoning summaries, Node v24.14.1 for local scripts.
- `codex login status` reported “Logged in using ChatGPT” before the batch and inside the isolation boundary before each run. ChatGPT login was required. No API key was passed.
- [Input builder](../../scripts/build-check-inputs.ts) copied the frozen text block and filled only ORIGINAL and REWRITE. Pair IDs were filenames outside the sessions. Each process read a single input on stdin with no fixture metadata, score sheet, memory or prior conversation.
- Each process started in a distinct, empty temporary directory outside the checkout, in a read-only sandbox. An outer macOS sandbox denied reads and writes to the code tree, run scratch directory, Codex memories and session history. Access to the project and input directory was checked before the batch. The parent process supplied stdin and collected stdout.
- All 33 runs used the same invocation below. The CLI header reported `approval: on-request` despite the global `-a never` argument. Execution was non-interactive and no approval was granted. The outer filesystem restrictions applied independently.
- F01 ran first, then at most three sessions ran concurrently. All 33 returned nonempty stdout and exit code 0 on attempt one. No failures, retries or replacement answers. Files `F01.txt` through `F33.txt` preserve raw stdout, including Markdown line breaks. Diagnostic stderr and launch logs stayed outside the repository.

```sh
codex -a never exec --ignore-user-config --ignore-rules --skip-git-repo-check \
  --ephemeral --sandbox read-only --color never -m gpt-6-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' \
  -c 'web_search="disabled"' --disable memories --disable shell_tool \
  --disable unified_exec --disable computer_use --disable multi_agent -
```

The command shows the inner CLI settings only. The parent provided a minimal environment and the separate filesystem restrictions. To reproduce the score offline, run `node evaluation/scripts/score-check-runs.ts` from the repository root. It applies [manual decisions](SCORING.md) after checking verbatim quotes and candidate overlaps. No new model sessions are needed.
