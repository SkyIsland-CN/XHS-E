from pydantic import BaseModel


class ExtractParams(BaseModel):
    url: str
    download: bool = False
    index: list[str | int] | None = None
    cookie: str = None
    proxy: str = None
    skip: bool = False
    include_comments: bool = False
    max_comments: int = 50
    include_nested: bool = False


class ExtractData(BaseModel):
    message: str
    params: ExtractParams
    data: dict | None
