import os
import re
from datetime import datetime
from typing import Literal

from bson import ObjectId
from dotenv import load_dotenv
from mcp.server import MCPServer
from pymongo import MongoClient

load_dotenv()

db_url = os.getenv('DB_URL')
if not db_url:
    raise RuntimeError('DB_URL не знайдено в .env')

# print() не використовуємо: stdout зайнятий обміном повідомленнями з LM Studio
db = MongoClient(db_url).get_database()
authors_collection = db['authors']
articles_collection = db['articles']

mcp = MCPServer('Lab6')

CONTENT_PREVIEW_LENGTH = 200


def to_dict(document: dict) -> dict:
    document['id'] = str(document.pop('_id'))
    document.pop('__v', None)
    document.pop('passwordHash', None)
    for key, value in document.items():
        if isinstance(value, ObjectId):
            document[key] = str(value)
        elif isinstance(value, datetime):
            document[key] = value.strftime('%Y-%m-%d %H:%M')
    return document


def articles_to_list(cursor) -> list[dict]:
    author_names = {str(author['_id']): author['name'] for author in authors_collection.find({}, {'name': 1})}
    articles = []
    for document in cursor:
        article = to_dict(document)
        article['author'] = author_names.get(article['author'], 'Unknown')
        if len(article['content']) > CONTENT_PREVIEW_LENGTH:
            article['content'] = article['content'][:CONTENT_PREVIEW_LENGTH] + '...'
        article['illustrations'] = [{'url': item.get('url'), 'caption': item.get('caption')}
                                    for item in article.get('illustrations', [])]
        articles.append(article)
    return articles


@mcp.tool()
def get_authors() -> list[dict]:
    """Get all authors of the website from the database: name, address, login, email."""
    return [to_dict(author) for author in authors_collection.find({}, {'passwordHash': 0})]


@mcp.tool()
def get_articles() -> list[dict]:
    """Get all articles from the database: title, topic, author name, short content, illustrations."""
    return articles_to_list(articles_collection.find())


@mcp.tool()
def sort_articles(field: Literal['title', 'topic', 'createdAt'], descending: bool = False) -> list[dict]:
    """Get all articles sorted by the given field.

    Args:
        field: Field to sort by: title, topic or createdAt (publication date)
        descending: True for descending order (Z-A, newest first), False for ascending (A-Z, oldest first)
    """
    order = -1 if descending else 1
    # collation 'uk' - щоб українські літери (є, і, ї, ґ) сортувались за абеткою
    return articles_to_list(articles_collection.find().sort(field, order).collation({'locale': 'uk'}))


@mcp.tool()
def search_articles(text: str) -> list[dict]:
    """Search articles that contain the given word or phrase in title, topic or content (case-insensitive).

    Args:
        text: Word or phrase to search for
    """
    query = {'$regex': re.escape(text), '$options': 'i'}
    cursor = articles_collection.find({'$or': [{'title': query}, {'topic': query}, {'content': query}]})
    return articles_to_list(cursor)


if __name__ == '__main__':
    mcp.run(transport='stdio')