from bson import ObjectId
from fastapi import HTTPException
from bcrypt import gensalt, hashpw


def serialize_document(document: dict) -> dict:
    document['id'] = str(document.pop('_id'))
    if isinstance(document.get('author'), ObjectId):
        document['author'] = str(document['author'])
    for illustration in document.get('illustrations', []):
        illustration.pop('_id', None)
    return document


def get_object_id(value) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(status_code=400, detail='Id має містити 24 шістнадцяткові символи')

    return ObjectId(value)

def hash_password(password: str) -> str:
    password_bytes = password.encode('utf-8')
    password_hash = hashpw(password_bytes, gensalt(10))
    return password_hash.decode('utf-8')