/**
 * 새 공고 기준 (R8, L68): 가장 최근 수집 회차에 들어온 공고가 "새 공고"다. 다음 수집 회차 전까지 유지된다.
 * - none: 수집한 적 없음 → 새 공고 없음
 * - all: 수집 회차가 하나뿐 → 모든 공고가 새 공고
 * - after: 바로 앞 회차가 끝난 시각(ms) 뒤에 수집된 공고가 새 공고
 */
export type NewSince = { kind: "none" } | { kind: "all" } | { kind: "after"; at: number };

/**
 * 같은 수집 회차로 볼 수집 기록 사이의 최대 간격.
 * 수집 기록(`js_collect_runs`)은 사이트마다 그 사이트를 다 모은 뒤 남고, 한 회차는 110초 안에 끝난다(js-collect BUDGET_MS).
 */
export const ROUND_GAP_MS = 10 * 60 * 1000;

/** 수집 기록 시각들(순서 무관)로 새 공고 기준을 정한다 */
export function newSince(runTimes: readonly string[]): NewSince {
  const times = runTimes.map((t) => new Date(t).getTime()).filter((t) => !Number.isNaN(t)).sort((a, b) => b - a);
  if (times.length === 0) return { kind: "none" };
  for (let i = 1; i < times.length; i++) {
    if (times[i - 1] - times[i] > ROUND_GAP_MS) return { kind: "after", at: times[i] };
  }
  return { kind: "all" };
}

export function isNewPosting(collectedAt: string, since: NewSince): boolean {
  const at = new Date(collectedAt).getTime();
  if (Number.isNaN(at) || since.kind === "none") return false;
  return since.kind === "all" || at > since.at;
}
