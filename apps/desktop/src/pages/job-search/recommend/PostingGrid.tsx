import { isNewPosting, type NewSince } from "../../../features/job-search/newSince";
import type { SortedPosting } from "../../../features/job-search/sortPostings";
import PostingCard from "./PostingCard";

interface PostingGridProps {
  items: SortedPosting[];
  /** 가장 최근 수집 회차에 들어온 공고에 "새" 표시 (R8, L68) */
  newSince: NewSince;
  /** 지금 프로필 버전. 채점 버전이 이보다 낮으면 "이전 프로필 기준" (R23) */
  profileVersion: number;
  /** 카드를 눌러 상세 팝업 열기 (R10) */
  onOpen: (id: string) => void;
}

/** 공고 카드 3열 (R4) */
function PostingGrid({ items, newSince, profileVersion, onOpen }: PostingGridProps) {
  return (
    <div className="js-recommend__grid">
      {items.map(({ posting, days }) => (
        <PostingCard
          key={posting.id}
          posting={posting}
          days={days}
          isNew={isNewPosting(posting.collectedAt, newSince)}
          stale={posting.profileVersion < profileVersion}
          onOpen={() => onOpen(posting.id)}
        />
      ))}
    </div>
  );
}

export default PostingGrid;
