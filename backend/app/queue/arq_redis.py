import redis.asyncio as aioredis
from arq import create_pool
from arq.connections import RedisSettings
from typing import Optional, Callable, Any
import logging
import json
from datetime import datetime

logger = logging.getLogger("sayali.queue")

redis_pool = None
arq_pool = None

REDIS_SETTINGS = RedisSettings(
    host="localhost",
    port=6379,
    database=0,
)

async def startup_redis_pool():
    global redis_pool, arq_pool
    try:
        redis_pool = aioredis.from_url("redis://localhost:6379/0")
        await redis_pool.ping()
        arq_pool = await create_pool(REDIS_SETTINGS)
        logger.info("Redis/ARQ pools initialized successfully")
        return True
    except Exception as e:
        logger.warning(f"Redis/ARQ initialization failed: {e}")
        return False

async def shutdown_redis_pool():
    global redis_pool, arq_pool
    if arq_pool:
        await arq_pool.close()
        arq_pool = None
    if redis_pool:
        await redis_pool.aclose()
        redis_pool = None
    logger.info("Redis/ARQ pools closed")

async def publish_event(channel: str, data: dict) -> bool:
    global redis_pool
    if not redis_pool:
        return False
    try:
        await redis_pool.publish(channel, json.dumps(data))
        return True
    except Exception as e:
        logger.error(f"Failed to publish event to {channel}: {e}")
        return False

async def subscribe_events(channel: str, handler: Callable[[dict], Any]):
    global redis_pool
    if not redis_pool:
        return
    pubsub = redis_pool.pubsub()
    await pubsub.subscribe(channel)
    
    async def listen():
        async for message in pubsub.listen():
            if message["type"] == "message":
                try:
                    data = json.loads(message["data"])
                    await handler(data)
                except Exception as e:
                    logger.error(f"Error handling message: {e}")
    
    import asyncio
    asyncio.create_task(listen())

def get_arq_pool():
    return arq_pool