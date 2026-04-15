import type { ExtractData, ExtractParams } from "@/types/xhs"
import { normalizeBaseUrl } from "@/utils/format"

export type ApiError = {
  message: string
  status?: number
}

export async function postDetail(
  baseUrl: string,
  params: ExtractParams
): Promise<ExtractData> {
  const base = normalizeBaseUrl(baseUrl)
  const endpoint = base ? `${base}/xhs/detail` : "/xhs/detail"

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(params),
  })

  if (!resp.ok) {
    const text = await resp.text().catch(() => "")
    throw {
      message: text || `请求失败 (${resp.status})`,
      status: resp.status,
    } satisfies ApiError
  }

  return (await resp.json()) as ExtractData
}

