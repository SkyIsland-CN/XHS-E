from unittest import IsolatedAsyncioTestCase

from source.application.app import XHS
from source.module.settings import Settings
from source.expansion import Namespace


class TestCommentsIntegration(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.xhs_cm = XHS(**Settings().run())
        self.xhs = await self.xhs_cm.__aenter__()

    async def asyncTearDown(self):
        await self.xhs_cm.__aexit__(None, None, None)

    async def test_include_comments_true(self):
        async def fake_get_html_data(url, data, cookie, proxy, count):
            return "note_123", Namespace({})

        def fake_extract_data(namespace, id_, count):
            return {"作品ID": id_, "作者ID": "u", "作者昵称": "n"}

        async def fake_deal_download_tasks(data, namespace, id_, download, index, count):
            return data

        called = {"v": False}

        async def fake_get_comments(
            note_id,
            cookie=None,
            proxy=None,
            max_comments=50,
            include_nested=False,
        ):
            called["v"] = True
            return [{"id": "c1", "content": "hello"}]

        self.xhs._get_html_data = fake_get_html_data
        self.xhs._extract_data = fake_extract_data
        self.xhs._deal_download_tasks = fake_deal_download_tasks
        self.xhs.comment.get_comments = fake_get_comments

        result = await self.xhs._XHS__deal_extract(
            "https://example.com/explore/note_123",
            False,
            None,
            True,
            None,
            None,
            True,
            10,
            False,
        )

        self.assertTrue(called["v"])
        self.assertIn("评论数据", result)
        self.assertEqual(result["评论数据"][0]["id"], "c1")

    async def test_include_comments_false(self):
        async def fake_get_html_data(url, data, cookie, proxy, count):
            return "note_123", Namespace({})

        def fake_extract_data(namespace, id_, count):
            return {"作品ID": id_, "作者ID": "u", "作者昵称": "n"}

        async def fake_deal_download_tasks(data, namespace, id_, download, index, count):
            return data

        called = {"v": False}

        async def fake_get_comments(*args, **kwargs):
            called["v"] = True
            return [{"id": "c1"}]

        self.xhs._get_html_data = fake_get_html_data
        self.xhs._extract_data = fake_extract_data
        self.xhs._deal_download_tasks = fake_deal_download_tasks
        self.xhs.comment.get_comments = fake_get_comments

        result = await self.xhs._XHS__deal_extract(
            "https://example.com/explore/note_123",
            False,
            None,
            True,
            None,
            None,
            False,
            10,
            False,
        )

        self.assertFalse(called["v"])
        self.assertNotIn("评论数据", result)
