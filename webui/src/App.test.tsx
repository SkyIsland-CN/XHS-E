import { render, screen } from "@testing-library/react"
import App from "@/App"

test("渲染工作台并显示评论采集入口", () => {
  render(<App />)
  expect(screen.getByText("创建任务")).toBeInTheDocument()
  expect(screen.getByText("采集评论")).toBeInTheDocument()
})

