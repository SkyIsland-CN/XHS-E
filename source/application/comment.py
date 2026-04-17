from xhshow import Xhshow
from typing import TYPE_CHECKING
from ..module import retry, sleep_time
from httpx import get

if TYPE_CHECKING:
    from ..module import Manager

__all__ = ["Comment"]

class Comment:
    encipher = Xhshow()
    api_url = "https://edith.xiaohongshu.com/api/sns/web/v2/comment/page"

    def __init__(self, manager: "Manager"):
        self.manager = manager
        self.client = manager.request_client
        self.headers = manager.blank_headers.copy()
        self.print = manager.print
        self.timeout = manager.timeout

    @retry
    async def get_comments(
        self,
        note_id: str,
        cookie: str = None,
        proxy: str = None,
        max_comments: int = 50,
        include_nested: bool = False,
    ) -> list[dict]:
        cursor = ""
        result: list[dict] = []

        while len(result) < max_comments:
            params = {
                "note_id": note_id,
                "cursor": cursor,
                "top_comment_id": "",
                "image_formats": "jpg,webp,avif",
            }

            cookies = cookie or dict(self.client.cookies)
            base_headers = (
                self.headers | {"Cookie": cookie} if cookie else self.headers.copy()
            )
            sign_headers = self.encipher.sign_headers_get(
                uri=self.api_url,
                cookies=cookies,
                params=params,
            )
            request_headers = base_headers | sign_headers

            if proxy:
                response = get(
                    self.api_url,
                    params=params,
                    headers=request_headers,
                    proxy=proxy,
                    follow_redirects=True,
                    verify=False,
                    timeout=self.timeout,
                )
            else:
                response = await self.client.get(
                    self.api_url,
                    params=params,
                    headers=request_headers,
                )

            await sleep_time()
            response.raise_for_status()
            payload = response.json()

            data = payload.get("data") or {}
            comments = data.get("comments") or []
            if not isinstance(comments, list) or not comments:
                break

            for c in comments:
                if len(result) >= max_comments:
                    break
                if isinstance(c, dict):
                    if include_nested:
                        result.append(c)
                    else:
                        copy = c.copy()
                        copy.pop("sub_comments", None)
                        copy.pop("subComments", None)
                        result.append(copy)

            has_more = data.get("has_more")
            next_cursor = data.get("cursor") or data.get("next_cursor") or data.get(
                "nextCursor"
            )
            if not has_more or not next_cursor or next_cursor == cursor:
                break
            cursor = next_cursor

        return result
