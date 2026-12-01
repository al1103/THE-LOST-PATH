# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cutscene-lifecycle.spec.ts >> natural completion of pause replay stays paused through cleanup and restores the canvas only on Resume
- Location: tests\e2e\ma-giau-lac\cutscene-lifecycle.spec.ts:274:1

# Error details

```
Test timeout of 120000ms exceeded.
```

# Page snapshot

```yaml
- generic:
  - main "MA GIẤU — LẠC":
    - generic:
      - generic:
        - region "Thông tin trong trò chơi":
          - generic "MỤC TIÊU HIỆN TẠI":
            - paragraph: MỤC TIÊU HIỆN TẠI
            - paragraph: Xem tờ họa đồ trên chiếc xe kéo cạnh cổng.
          - generic [aria-hidden]:
            - generic: MA GIẤU — LẠC
            - generic: ĐANG THEO DÕI
          - complementary "Phím điều khiển":
            - generic:
              - generic: W
              - generic: A
              - generic: S
              - generic: D
              - text: Di chuyển
            - generic: Chuột nhìn quanh
            - generic:
              - generic: Shift
              - text: Chạy
            - generic:
              - generic: E
              - text: Tương tác
            - generic:
              - generic: Q
              - text: Hé cửa khi đang nhìn cửa
            - generic:
              - generic: F
              - text: Đèn pin
            - generic:
              - generic: Esc
              - text: Tạm dừng
          - button "Tạm dừng trò chơi" [ref=e2] [cursor=pointer]: Tạm dừng
```