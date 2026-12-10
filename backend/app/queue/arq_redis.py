import logging
from typing import Optional, Callable, Any
import json

logger = logging.getLogger("sayali.queue")

# In-memory fallback for Redis when not available (local development)
redis_pool = None
arq_pool = None

# Simple in-memory event system for local development
_in_memory_publishers = {}
_MAX_IN_MEMORY_EVENTS = 1000


async def startup_redis_pool():
    """Initialize - no-op for local development without Redis."""
    global redis_pool, arq_pool
    logger.info("Redis not initialized - using in-memory fallback for local development")
    return True


async def shutdown_redis_pool():
    """Cleanup - no-op for local development."""
    global redis_pool, arq_pool
    redis_pool = None
    arq_pool = None
    logger.info("Redis pools closed (in-memory mode)")


async def publish_event(channel: str, data: dict) -> bool:
    """Publish event using in-memory fallback."""
    global redis_pool, _in_memory_publishers
    if not redis_pool:
        # Use in-memory fallback
        if channel not in _in_memory_publishers:
            _in_memory_publishers[channel] = []
        _in_memory_publishers[channel].append(data)
        overflow = len(_in_memory_publishers[channel]) - _MAX_IN_MEMORY_EVENTS
        if overflow > 0:
            del _in_memory_publishers[channel][:overflow]
        logger.info(f"Event published to {channel} (in-memory fallback)")
        return True
    try:
        if redis_pool:
            await redis_pool.publish(channel, json.dumps(data))
        return True
    except Exception as e:
        logger.error(f"Failed to publish event to {channel}: {e}")
        return False


async def subscribe_events(channel: str, handler: Callable[[dict], Any]):
    """Subscribe using in-memory fallback."""
    global _in_memory_publishers
    if channel in _in_memory_publishers:
        for data in _in_memory_publishers[channel]:
            await handler(data)
    logger.info(f"Subscribed to {channel} (in-memory fallback)")


def get_arq_pool():
    return arq_pool