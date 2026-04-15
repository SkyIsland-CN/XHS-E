## 1. 架构设计
前后端分离：Web UI 作为独立前端项目，通过 HTTP 调用现有 FastAPI 服务。开发期使用前端代理规避 CORS；生产期可选择同域反代或在后端增加 CORS（按需）。

```mermaid
flowchart LR
  A["浏览器 Web UI"] -->| "HTTPS/HTTP" | B["FastAPI 服务: XHS-Downloader"]
  B --> C["核心处理: XHS.__deal_extract"]
  C --> D["网络请求: httpx AsyncClient"]
  C --> E["文件落盘: Volume/Download"]
  C --> F["记录: SQLite (ExploreID/ExploreData/MappingData)"]
```

## 2. 技术说明
- 前端：React@18 + TypeScript + Vite
- 样式：Tailwind CSS（用于快速建立一致的设计系统与主题变量）
- 状态与数据请求：轻量封装 fetch（MVP），后续可演进到 TanStack Query
- 初始化工具：Vite
- 后端：沿用现有 FastAPI（见 [app.py](file:///workspace/source/application/app.py#L685-L757)）
- 部署形态：
  - 开发：`vite dev server` 代理到 `http://127.0.0.1:5556`
  - 生产（两种可选）：
    - 独立部署：前端静态站点 + 反向代理到 FastAPI
    - 同仓部署：后端增加静态文件服务（若你允许后端做小改动）

## 3. 路由定义
| 路由 | 用途 |
|---|---|
| / | 工作台：提交任务与任务列表 |
| /detail/:taskId | 作品详情：展示结构化数据与导出 |
| /settings | 设置：后端地址与默认参数 |

## 4. API 定义
后端沿用现有接口：

### 4.1 POST /xhs/detail
请求体（对应 [ExtractParams](file:///workspace/source/module/model.py#L4-L11)）：

```ts
export type ExtractParams = {
  url: string
  download?: boolean
  index?: Array<string | number> | null
  cookie?: string | null
  proxy?: string | null
  skip?: boolean
}
```

响应体（对应 [ExtractData](file:///workspace/source/module/model.py#L13-L16)）：

```ts
export type ExtractData = {
  message: string
  params: ExtractParams
  data: Record<string, unknown> | null
}
```

前端策略：
- `download=false`：优先用于快速预览数据（低成本）
- `download=true`：触发后端下载；UI 展示“已提交/已执行完毕”的结果提示
- `index`：仅对图文/图集生效；UI 以多值输入控件生成数组
- `cookie/proxy`：允许在“任务级别覆盖默认值”

## 5. 服务端架构图
后端不做结构调整的前提下，Web UI 仅依赖其公开 API；现有内部调用链如下（用于理解扩展点）：

```mermaid
flowchart TB
  A["FastAPI 路由: /xhs/detail"] --> B["XHS.setup_routes.handle"]
  B --> C["XHS.extract_links"]
  C --> D["XHS.__deal_extract"]
  D --> E["Html.request_url"]
  D --> F["Explore.run (提取数据)"]
  D --> G["Download/Image/Video (下载)"]
  D --> H["Recorder (SQLite)"]
```

## 6. 数据模型（前端本地）
本期前端不引入服务端数据库，任务列表与默认参数存储在浏览器本地存储（localStorage/IndexedDB 二选一，MVP 使用 localStorage）。

### 6.1 数据模型定义
```mermaid
erDiagram
  "Task" {
    string id
    string createdAt
    string url
    boolean download
    string indexJson
    boolean skip
    string status
    string message
    string responseJson
  }
  "Settings" {
    string apiBaseUrl
    string defaultCookieMasked
    string defaultProxy
    boolean defaultDownload
    boolean defaultSkip
  }
```

### 6.2 数据定义语言
本期无服务端 DDL；仅定义前端本地存储的 key 约定：
- `xhs_webui_settings_v1`
- `xhs_webui_tasks_v1`

