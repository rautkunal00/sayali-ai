#!/usr/bin/env python3
from alembic import command
from alembic.config import Config

def run_migrations():
    alembic_config = Config("alembic.ini")
    command.upgrade(alembic_config, "head")

if __name__ == "__main__":
    run_migrations()