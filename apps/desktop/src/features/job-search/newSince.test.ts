import { describe, expect, it } from "vitest";
import { isNewPosting, newSince } from "./newSince";

// 수집 기록은 사이트 하나를 다 모은 뒤 남는다. 같은 회차 공고는 그 기록보다 먼저 저장된다.
const lastWeekRound = ["2026-11-23T21:01:10Z", "2026-11-23T21:00:40Z"];
const thisWeekRound = ["2026-11-30T21:01:30Z", "2026-11-30T21:00:50Z"];

describe("newSince (새 공고 기준, R8)", () => {
  it("수집한 적이 없으면 새 공고가 없다", () => {
    const since = newSince([]);
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(false);
  });

  it("가장 최근 회차에 들어온 공고만 새 공고다 (사이트 기록보다 먼저 저장된 공고 포함)", () => {
    const since = newSince([...thisWeekRound, ...lastWeekRound]);
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(true);
    expect(isNewPosting("2026-11-30T21:01:20Z", since)).toBe(true);
    expect(isNewPosting("2026-11-23T21:00:20Z", since)).toBe(false);
  });

  it("탭을 열고 닫아도, 다음 수집 전까지는 계속 새 공고다 (시각을 저장하지 않는다)", () => {
    const runs = [...thisWeekRound, ...lastWeekRound];
    expect(isNewPosting("2026-11-30T21:00:10Z", newSince(runs))).toBe(true);
    expect(isNewPosting("2026-11-30T21:00:10Z", newSince(runs))).toBe(true);
  });

  it("다음 수집 회차가 오면 지난 회차 공고는 새 공고가 아니다", () => {
    const since = newSince(["2026-12-02T05:00:30Z", ...thisWeekRound, ...lastWeekRound]);
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(false);
    expect(isNewPosting("2026-12-02T05:00:10Z", since)).toBe(true);
  });

  it("기록 순서와 관계없이 같은 결과다", () => {
    const since = newSince([...lastWeekRound, ...thisWeekRound].reverse());
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(true);
    expect(isNewPosting("2026-11-23T21:00:20Z", since)).toBe(false);
  });

  it("회차가 하나뿐이면 모든 공고가 새 공고다", () => {
    const since = newSince(thisWeekRound);
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(true);
  });

  it("읽을 수 없는 시각은 건너뛴다", () => {
    const since = newSince(["깨진 값", ...thisWeekRound, ...lastWeekRound]);
    expect(isNewPosting("2026-11-30T21:00:10Z", since)).toBe(true);
    expect(isNewPosting("깨진 값", since)).toBe(false);
  });
});
