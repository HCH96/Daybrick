import { useEffect, useState } from "react";
import type { NewSince } from "../../../features/job-search/newSince";
import { loadRecommend, type RecommendPosting } from "../../../features/job-search/recommendApi";
import type { ServerSession } from "../../../features/server/session";
import { useServer } from "../../../features/server/useServer";

export type HomeRecommendState =
  | { kind: "loading" }
  /** 서버 연결이 없거나 로그인이 안 됨 (서버 업데이트 필요 등으로 막힌 때도 같다) */
  | { kind: "off" }
  | { kind: "error" }
  | { kind: "ready"; postings: RecommendPosting[]; lastCollectAt: string | null; newSince: NewSince };

type Loaded = Extract<HomeRecommendState, { kind: "error" } | { kind: "ready" }>;

/**
 * 홈 "새 추천 공고"가 쓸 추천 공고와 새 공고 기준 (R43, D9). 기준은 가장 최근 수집 회차 (구직 관리 R8·L68).
 * 서버에 연결·로그인돼 있으면 홈에 들어올 때(카드가 붙을 때) 한 번 읽고, 머무는 동안은 다시 읽지 않는다.
 * 세션이 바뀌거나 끊겼다 다시 이어지면 다시 읽는다.
 */
export function useHomeRecommend(): HomeRecommendState {
  const { config, sessionReady, serverSession, status } = useServer();
  // 구직 관리 화면과 같은 연결 조건 (JobSearchPage)
  const session = serverSession !== null && status === "connected" ? serverSession : null;
  const [loaded, setLoaded] = useState<{ session: ServerSession; value: Loaded } | null>(null);

  useEffect(() => {
    if (!session) return;
    let alive = true;
    loadRecommend(session)
      .then((result) => {
        if (!alive) return;
        const value: Loaded = result.ok
          ? {
              kind: "ready",
              postings: result.value.postings,
              lastCollectAt: result.value.lastCollectAt,
              newSince: result.value.newSince,
            }
          : { kind: "error" };
        setLoaded({ session, value });
      })
      .catch(() => {
        if (alive) setLoaded({ session, value: { kind: "error" } });
      });
    return () => {
      alive = false;
    };
  }, [session]);

  if (config === null || !sessionReady) return { kind: "loading" };
  if (!session) return { kind: "off" };
  if (!loaded || loaded.session !== session) return { kind: "loading" };
  return loaded.value;
}
