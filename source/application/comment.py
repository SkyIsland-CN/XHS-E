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
    api_uri = "/api/sns/web/v2/comment/page"

    def __init__(self, manager: "Manager"):
        self.manager = manager
        self.client = manager.request_client
        self.headers = manager.blank_headers.copy()
        self.print = manager.print
        self.timeout = manager.timeout

    @retry
    async def get_comments(self, note_id: str, cursor: str = "", cookie: str = None, proxy: str = None) -> dict:
        params = {
            "note_id": note_id,
            "cursor": cursor,
            "top_comment_id": "",
            "image_formats": "jpg,webp,avif"
        }
        
        cookies = dict(self.client.cookies)
        if cookie:
            cookies = cookie
            self.headers["Cookie"] = cookie

        sign_headers = self.encipher.sign_headers_get(
            uri=self.api_uri,
            cookies=cookies,
            params=params,
        )
        
        request_headers = self.headers | sign_headers
        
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
        
        return response.json()
