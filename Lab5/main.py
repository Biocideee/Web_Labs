from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from pymongo import ReturnDocument

from config.database import authors_collection, articles_collection
from schemas.article import ArticleCreate, ArticleUpdate, ArticleOut
from schemas.author import AuthorCreate, AuthorUpdate, AuthorOut
from utils.document import serialize_document, get_object_id, hash_password

app = FastAPI()
AUTHOR_PROJECTION = {'passwordHash': 0, '__v': 0}


@app.get('/api/authors', response_model=list[AuthorOut], response_model_exclude_none=True)
def get_all_authors():
    authors = authors_collection.find({}, AUTHOR_PROJECTION)
    return [serialize_document(author) for author in authors]


@app.get('/api/authors/{item_id}', response_model=AuthorOut, response_model_exclude_none=True)
def get_author_by_id(item_id: str):
    author = authors_collection.find_one({'_id': get_object_id(item_id)}, AUTHOR_PROJECTION)
    if author is None:
        raise HTTPException(status_code=404, detail=f"Автора '{item_id}' не існує")
    return serialize_document(author)


@app.get('/api/articles', response_model=list[ArticleOut], response_model_exclude_none=True)
def get_all_articles():
    articles = articles_collection.find({}, {'__v': 0})
    return [serialize_document(article) for article in articles]


@app.get('/api/articles/{item_id}', response_model=ArticleOut, response_model_exclude_none=True)
def get_article_by_id(item_id: str):
    article = articles_collection.find_one({'_id': get_object_id(item_id)}, {'__v': 0})
    if article is None:
        raise HTTPException(status_code=404, detail=f"Статтю '{item_id}' не знайдено")
    return serialize_document(article)


@app.post('/api/authors', status_code=201, response_model=AuthorOut, response_model_exclude_none=True)
def add_author(author: AuthorCreate):
    if authors_collection.find_one({'login': author.login}, {'_id': 1}) is not None:
        raise HTTPException(status_code=409, detail=f"Логін '{author.login}' вже зайнятий")

    new_author = author.model_dump(exclude=['password'], exclude_none=True)
    new_author['passwordHash'] = hash_password(author.password)
    time_now = datetime.now(timezone.utc)
    new_author['createdAt'] = time_now
    new_author['updatedAt'] = time_now
    result = authors_collection.insert_one(new_author)
    created_author = authors_collection.find_one({'_id': result.inserted_id}, AUTHOR_PROJECTION)

    return serialize_document(created_author)


@app.post('/api/articles', status_code=201, response_model=ArticleOut, response_model_exclude_none=True)
def add_article(article: ArticleCreate):
    object_id = get_object_id(article.author)
    if not authors_collection.find_one({'_id': object_id}, {'_id': 1}):
        raise HTTPException(status_code=400, detail=f"Автора '{article.author}' не знайдено")

    new_article = article.model_dump(exclude_none=True)
    new_article['author'] = object_id
    time_now = datetime.now(timezone.utc)
    new_article['createdAt'] = time_now
    new_article['updatedAt'] = time_now
    result = articles_collection.insert_one(new_article)
    created_article = articles_collection.find_one({'_id': result.inserted_id}, {'__v': 0})

    return serialize_document(created_article)


@app.put('/api/authors/{item_id}', response_model=AuthorOut, response_model_exclude_none=True)
def edit_author(item_id: str, body: AuthorUpdate):
    object_id = get_object_id(item_id)
    changes = body.model_dump(exclude_none=True, exclude_unset=True)

    if not changes:
        raise HTTPException(status_code=400, detail="Нічого оновлювати")

    if 'login' in changes:
        if authors_collection.find_one({'login': changes['login'], '_id': {'$ne': object_id}}, {'_id': 1}):
            raise HTTPException(status_code=409, detail=f"Логін '{changes['login']}' вже зайнятий")

    if 'password' in changes:
        changes['passwordHash'] = hash_password(changes.pop('password'))

    changes['updatedAt'] = datetime.now(timezone.utc)

    updated_author = authors_collection.find_one_and_update({'_id': object_id}, {'$set': changes},
                                                            projection=AUTHOR_PROJECTION,
                                                            return_document=ReturnDocument.AFTER)

    if updated_author is None:
        raise HTTPException(status_code=404, detail=f"Автора '{item_id}' не знайдено")

    return serialize_document(updated_author)


@app.put('/api/articles/{item_id}', response_model=ArticleOut, response_model_exclude_none=True)
def edit_article(item_id: str, body: ArticleUpdate):
    object_id = get_object_id(item_id)
    changes = body.model_dump(exclude_none=True)
    if not changes:
        raise HTTPException(status_code=400, detail="Нічого оновлювати")

    changes['updatedAt'] = datetime.now(timezone.utc)

    updated_article = articles_collection.find_one_and_update({'_id': object_id}, {'$set': changes},
                                                              projection={'__v': 0},
                                                              return_document=ReturnDocument.AFTER)
    if updated_article is None:
        raise HTTPException(status_code=404, detail=f"Статті '{item_id}' не знайдено")

    return serialize_document(updated_article)


@app.delete('/api/authors/{item_id}', status_code=204)
def delete_author(item_id: str):
    object_id = get_object_id(item_id)
    if articles_collection.find_one({'author': object_id}, {'_id': 1}):
        raise HTTPException(status_code=409, detail=f"У автора {item_id} є статті, спочатку видаліть їх")

    result = authors_collection.delete_one({'_id': object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"Автора {item_id} не знайдено")


@app.delete('/api/articles/{item_id}', status_code=204)
def delete_article(item_id: str):
    object_id = get_object_id(item_id)
    result = articles_collection.delete_one({'_id': object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"Статті {item_id} не знайдено")
