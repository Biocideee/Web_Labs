import os

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.server_api import ServerApi

load_dotenv()

db_url = os.getenv("DB_URL")
if not db_url:
    raise RuntimeError("DB_URL не знайдено в .env")

client = MongoClient(db_url, server_api=ServerApi('1'))

# Send a ping to confirm a successful connection
client.admin.command('ping')
print("Pinged your deployment. You successfully connected to MongoDB!")

db = client.get_database()
authors_collection = db['authors']
articles_collection = db['articles']