# QA component — R13 bắt buộc trước harness

MethodPRE01 actualOVERALLPASS CLIExit0 yêu cầu thêm case trước tạo/chạy.

| ID | Setup thật | Expected |
| --- | --- | --- |
| R13 entry-latch keeps readiness after deliberate focus move | MountactualUIwithvalidsession/callback/CSS;assertquerytrueandactiveElementSkip immediately. Focus the separate connected fixture button using real .focus();observe activeElement fixture;query twice. | Query remains true when all other live checks still pass; activeElement remains fixture button, no focusin/DOMmutation/callback from query. A new session must perform new successful entry focus; no private latch introspection. |

ExactSkip hook skip-presentation/typebutton/nameBỏ qua, shared with v3UI. Source/CSS/contracts must bindactualFreeze9 before run.10s percase/retries0; no screenshot/trace/video; no native/main/voice/visual/Gateclaim.
