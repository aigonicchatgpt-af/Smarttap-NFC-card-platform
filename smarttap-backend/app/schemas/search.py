from pydantic import BaseModel


class SearchResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str

    model_config = {
        "from_attributes": True
    }