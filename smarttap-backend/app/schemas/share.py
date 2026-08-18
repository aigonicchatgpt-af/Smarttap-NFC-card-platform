from pydantic import BaseModel


class ShareResponse(BaseModel):
    url: str