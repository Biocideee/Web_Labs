from pydantic import BaseModel, Field, ConfigDict
from enum import Enum
from datetime import datetime


class Illustration(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

    url: str = Field(pattern=r'^https?://', max_length=500,
                     description='Illustration URL is required. Must have at most 500 characters',
                     examples=['https://picsum.photos/seed/fastapi/800/500'])
    caption: str | None = Field(default=None, max_length=200, description='Caption must be at most 200 characters',
                                examples=['Swagger UI'])


class IllustrationOut(BaseModel):
    url: str
    caption: str | None = None


class TopicEnum(str, Enum):
    TECHNOLOGY = "Technology"
    SCIENCE = "Science"
    CULTURE = "Culture"
    TRAVEL = "Travel"
    HEALTH = "Health"
    EDUCATION = "Education"
    OTHER = "Other"


class ArticleCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

    author: str = Field(pattern=r'^[0-9a-f]{24}$', description='ID must contain 24 hex characters',
                        examples=['6aaab3cdef1487323e0a94d7'])
    topic: TopicEnum = Field(examples=['Technology'])
    title: str = Field(min_length=3, max_length=200, description='Title must have 3-200 characters',
                       examples=['Створення REST API на FastAPI'])
    content: str = Field(min_length=20, max_length=50000, description='Content must have 20-50000 characters',
                         examples=[
                             'FastAPI дозволяє швидко створювати REST API на Python. '
                             'Pydantic перевіряє дані запиту, а документація Swagger генерується автоматично.'])
    illustrations: list[Illustration] = Field(default_factory=list, max_length=10)


class ArticleUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

    topic: TopicEnum | None = Field(default=None)
    title: str | None = Field(default=None, min_length=3, max_length=200,
                              description='Title must have 3-200 characters')
    content: str | None = Field(default=None, min_length=20, max_length=50000,
                                description='Content must have 20-50000 characters')
    illustrations: list[Illustration] | None = Field(default=None, max_length=10)


class ArticleOut(BaseModel):
    id: str
    author: str
    topic: str
    title: str
    content: str
    illustrations: list[IllustrationOut] = []
    createdAt: datetime | None = None
    updatedAt: datetime | None = None
