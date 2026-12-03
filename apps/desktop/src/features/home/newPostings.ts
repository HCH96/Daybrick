import { isNewPosting, type NewSince } from "../job-search/newSince";
import type { RecommendPosting } from "../job-search/recommendApi";
import { sortPostings, type SortedPosting } from "../job-search/sortPostings";

/** 홈 카드에 보일 새 공고 수 */
export const NEW_POSTINGS_TOP = 3;

export interface NewPostingsView {
  /** 새 공고 전체 수 (마감 지난 공고 제외) */
  count: number;
  /** 점수 높은 순 상위 3개 */
  top: SortedPosting[];
}

/**
 * 홈 "새 추천 공고" (R44–R45, D11).
 * 새 공고 = 가장 최근 수집 회차에 들어온 공고 (구직 관리 PostingGrid와 같은 기준, 구직 관리 R8·L68).
 * 수집한 적 없으면 0개. 마감 지난 공고는 빼고(구직 관리 R5) 적합도 높은 순으로 고른다.
 */
export function newPostings(postings: readonly RecommendPosting[], since: NewSince, now: Date): NewPostingsView {
  const fresh = sortPostings(postings, "score", now).filter((p) => isNewPosting(p.posting.collectedAt, since));
  return { count: fresh.length, top: fresh.slice(0, NEW_POSTINGS_TOP) };
}
