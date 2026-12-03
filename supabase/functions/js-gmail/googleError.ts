// js-gmail 공용: Gmail API 오류 응답을 실패 종류로 나눈다 (job-search R70, L69).
// 401과 권한 부족 403만 "끊김"(rejected)이다. API가 꺼졌거나 사용량을 넘은 403은 토큰 문제가 아니라 끊지 않는다.
// 바깥 모듈을 쓰지 않는 순수 함수라 Node에서도 따로 돌려 볼 수 있다.

export type GmailFail = "rejected" | "api-off" | "network" | "upstream";

/** Google Cloud 프로젝트에서 Gmail API가 사용 설정되지 않음 */
const API_OFF = new Set(["accessNotConfigured", "SERVICE_DISABLED"]);
/** 토큰에 Gmail 권한이 없음 (권한 취소·범위 부족) */
const NO_PERMISSION = new Set(["insufficientPermissions", "ACCESS_TOKEN_SCOPE_INSUFFICIENT"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 오류 본문에서 Google 오류 이유 코드들을 모은다 (errors[].reason, details[].reason, status) */
export function googleErrorCodes(body: unknown): string[] {
  const error = isRecord(body) ? body.error : undefined;
  if (!isRecord(error)) return [];
  const codes: string[] = [];
  for (const list of [error.errors, error.details]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) if (isRecord(item) && typeof item.reason === "string") codes.push(item.reason);
  }
  if (typeof error.status === "string") codes.push(error.status);
  return codes;
}

/** Gmail API 실패 응답(상태 번호·본문) → 실패 종류와 로그에 남길 코드 */
export function classifyGmailError(status: number, body: unknown): { reason: GmailFail; codes: string[] } {
  const codes = googleErrorCodes(body);
  if (status === 401) return { reason: "rejected", codes };
  if (status === 403) {
    if (codes.some((c) => API_OFF.has(c))) return { reason: "api-off", codes };
    if (codes.some((c) => NO_PERMISSION.has(c))) return { reason: "rejected", codes };
  }
  // 사용량 초과(rateLimitExceeded 등)·알 수 없는 403·그 밖의 오류는 일시 오류로 보고 연결을 끊지 않는다
  return { reason: "upstream", codes };
}
