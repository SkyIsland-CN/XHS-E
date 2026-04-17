export type ExtractParams = {
  url: string
  download?: boolean
  index?: Array<string | number> | null
  cookie?: string | null
  proxy?: string | null
  skip?: boolean
  include_comments?: boolean
  max_comments?: number
  include_nested?: boolean
}

export type ExtractData = {
  message: string
  params: ExtractParams
  data: Record<string, unknown> | null
}

export type TaskStatus = "idle" | "running" | "success" | "error"

export type Task = {
  id: string
  createdAt: number
  url: string
  params: Omit<ExtractParams, "url">
  status: TaskStatus
  message?: string
  response?: ExtractData
  error?: string
}

