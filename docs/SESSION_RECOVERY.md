# Existing-agent session recovery

Observed 2026-11-29 during the V2 handoff: coordinator 00 returned `session_turn_limit_exceeded` after the long V1 task. Preserve the same thread UUID; do not create replacement agents or resend work until the failed/in-progress operation is understood.

Native recovery used by root:

1. Start `codex resume <existing-thread-uuid> --no-alt-screen` with `tty:true` through the existing shell execution tool. This rejoins the existing session; it does not create a new agent. Do not override its model/permissions.
2. Wait until the resumed TUI is idle, type `/compact` once.
3. The Windows ConPTY advertises Win32 input mode (`CSI ? 9001 h`). Plain CR/LF did not submit the draft in this host. A separate Enter key event was delivered as the literal input bytes represented by `\u001b[13;28;13;1;0;1_\u001b[13;28;13;0;0;1_`.
4. The TUI visibly entered **Compacting context** and the existing thread became active. Root observed **Context compacted · 1m 20s**, then resumed the unfinished V2 task. Wait for completion and check status before sending the remaining task.
5. Use `read_thread` to verify the same UUID and retain `agents.json` IDs. After compacting, reload the current canonical spec/plan and only continue unfinished work. Exit the extra TUI viewer when safe: type `/quit`, then send the separate Win32 Enter event; do not confuse writing a slash-command draft with executing it.

The earlier raw `app-server proxy` attempt did not acknowledge initialization; its root-owned process tree was stopped before native TUI recovery. Do not repeat it. Recovery helper/protocol scratch files are confined to ignored `test-results/agent-recovery/`, outside packaged game files.
