import logging
import sys
from pathlib import Path

def setup_logging():
    log_dir = Path(__file__).parent.parent.parent.parent / "logs"
    log_dir.mkdir(exist_ok=True)
    
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        handlers=[
            logging.StreamHandler(sys.stdout),
            logging.FileHandler(log_dir / "sayali.log", encoding="utf-8")
        ]
    )
    return logging.getLogger("sayali")

logger = setup_logging()
