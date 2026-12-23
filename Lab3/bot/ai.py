from google import genai

from bot.config import AI_API_KEY

MODEL = "gemini-3.6-flash"

client = genai.Client(api_key=AI_API_KEY)


async def ask_ai(prompt):
    response = await client.aio.models.generate_content(model=MODEL, contents=prompt)
    return response.text or "ШІ не повернув відповіді"
