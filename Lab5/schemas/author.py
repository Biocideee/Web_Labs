import re

from pydantic import BaseModel, Field, field_validator, ConfigDict
from datetime import datetime


class AuthorCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

    name: str = Field(min_length=2, max_length=100, description="Name must be 2-100 characters",
                      examples=['Колодницький Володимир'])
    address: str = Field(min_length=3, max_length=200, description="Address must be 3-200 characters",
                         examples=['Літературна 12'])
    login: str = Field(pattern=r'^[a-z0-9_]{3,30}$', description='Login: 3-30 latin letters, digits or _',
                       examples=['test123'])
    password: str = Field(min_length=8, description="Password must be at least 8 characters", examples=['pass1234'])
    email: str | None = Field(default=None, pattern=r'^\S+@\S+\.\S+$', examples=['test123@example.com'])

    @field_validator('password')
    @classmethod
    def validate_password(cls, value: str | None) -> str | None:
        if value is None:
            return value
        if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
            raise ValueError("Password must contain a letter and a digit")
        if len(value.encode('utf-8')) > 72:
            raise ValueError("Password is too long")
        return value


class AuthorUpdate(AuthorCreate):
    name: str | None = Field(default=None, min_length=2, max_length=100, description="Name must be 2-100 characters",
                             examples=['Іван Петренко'])
    address: str | None = Field(default=None, min_length=3, max_length=200,
                                description="Address must be 3-200 characters",
                                examples=['Львів, вул. Шевченка, 5'])
    login: str | None = Field(default=None, pattern=r'^[a-z0-9_]{3,30}$',
                              description='Login: 3-30 latin letters, digits or _',
                              examples=['ivan_petrenko'])
    password: str | None = Field(default=None, min_length=8, description="Password must be at least 8 characters",
                                 examples=['Secret123'])
    email: str | None = Field(default=None, pattern=r'^\S+@\S+\.\S+$', examples=['ivan.petrenko@example.com'])


class AuthorOut(BaseModel):
    id: str
    name: str
    address: str
    login: str
    email: str | None = None
    createdAt: datetime | None = None
    updatedAt: datetime | None = None
