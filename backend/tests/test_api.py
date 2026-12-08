import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

@pytest.fixture
def client():
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture
def auth_header(client):
    client.post("/api/v1/auth/register", json={
        "email": "testuser@example.com",
        "password": "password123"
    })
    response = client.post("/api/v1/auth/login", data={
        "username": "testuser@example.com",
        "password": "password123"
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "SAYALI AI Ecosystem"
    assert data["status"] == "online"

def test_register_user(client):
    response = client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "password": "password123",
        "full_name": "Test User"
    })
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["full_name"] == "Test User"
    assert data["role"] == "user"

def test_register_duplicate_email(client):
    client.post("/api/v1/auth/register", json={
        "email": "dup@example.com",
        "password": "password123"
    })
    response = client.post("/api/v1/auth/register", json={
        "email": "dup@example.com",
        "password": "password456"
    })
    assert response.status_code == 400

def test_login_user(client):
    client.post("/api/v1/auth/register", json={
        "email": "login@example.com",
        "password": "password123"
    })
    
    response = client.post("/api/v1/auth/login", data={
        "username": "login@example.com",
        "password": "password123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_invalid_credentials(client):
    response = client.post("/api/v1/auth/login", data={
        "username": "nonexistent@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 400

def test_login_wrong_password(client):
    client.post("/api/v1/auth/register", json={
        "email": "wrongpass@example.com",
        "password": "password123"
    })
    
    response = client.post("/api/v1/auth/login", data={
        "username": "wrongpass@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 400

def test_create_task(client, auth_header):
    response = client.post(
        "/api/v1/tasks",
        json={"description": "Test task"},
        headers=auth_header
    )
    assert response.status_code == 201
    data = response.json()
    assert data["description"] == "Test task"
    assert data["state"] == "created"
    assert "id" in data

def test_create_task_unauthorized(client):
    response = client.post(
        "/api/v1/tasks",
        json={"description": "Test task"}
    )
    assert response.status_code == 401

def test_list_tasks_with_auth(client, auth_header):
    client.post(
        "/api/v1/tasks",
        json={"description": "Task 1"},
        headers=auth_header
    )
    client.post(
        "/api/v1/tasks",
        json={"description": "Task 2"},
        headers=auth_header
    )
    
    response = client.get(
        "/api/v1/tasks",
        headers=auth_header
    )
    assert response.status_code == 200
    tasks = response.json()
    assert len(tasks) == 2

def test_protected_route_without_token(client):
    response = client.get("/api/v1/users/me")
    assert response.status_code == 401

def test_get_current_user(client, auth_header):
    response = client.get("/api/v1/users/me", headers=auth_header)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "testuser@example.com"

def test_task_state_transition(client, auth_header):
    create_response = client.post(
        "/api/v1/tasks",
        json={"description": "Transition test task", "requires_approval": True},
        headers=auth_header
    )
    task_id = create_response.json()["id"]
    
    update_response = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"state": "running"},
        headers=auth_header
    )
    assert update_response.status_code == 200
    
    get_response = client.get(f"/api/v1/tasks/{task_id}", headers=auth_header)
    assert get_response.json()["state"] == "running"

def test_tasks_stats(client, auth_header):
    client.post("/api/v1/tasks", json={"description": "Task 1"}, headers=auth_header)
    client.post("/api/v1/tasks", json={"description": "Task 2"}, headers=auth_header)
    
    response = client.get("/api/v1/tasks/stats", headers=auth_header)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 2

def test_create_memory(client, auth_header):
    response = client.post(
        "/api/v1/memory",
        json={"content": "Test memory content"},
        headers=auth_header
    )
    assert response.status_code == 201

def test_list_memory(client, auth_header):
    response = client.get("/api/v1/memory", headers=auth_header)
    assert response.status_code == 200

def test_task_state_transition_to_completed(client, auth_header):
    create_response = client.post(
        "/api/v1/tasks",
        json={"description": "Completion test"},
        headers=auth_header
    )
    task_id = create_response.json()["id"]
    
    update_response = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"state": "completed", "result": "Task completed successfully"},
        headers=auth_header
    )
    assert update_response.status_code == 200
    
    get_response = client.get(f"/api/v1/tasks/{task_id}", headers=auth_header)
    assert get_response.json()["state"] == "completed"
    assert "completed_at" in get_response.json()

def test_delete_task(client, auth_header):
    create_response = client.post(
        "/api/v1/tasks",
        json={"description": "To be deleted"},
        headers=auth_header
    )
    task_id = create_response.json()["id"]
    
    delete_response = client.delete(f"/api/v1/tasks/{task_id}", headers=auth_header)
    assert delete_response.status_code == 204
    
    get_response = client.get(f"/api/v1/tasks/{task_id}", headers=auth_header)
    assert get_response.status_code == 404

def test_run_task_endpoint(client, auth_header):
    create_response = client.post(
        "/api/v1/tasks",
        json={"description": "Run test task", "requires_approval": True},
        headers=auth_header
    )
    task_id = create_response.json()["id"]
    
    run_response = client.post(f"/api/v1/tasks/{task_id}/run", headers=auth_header)
    assert run_response.status_code in [200, 201]

def test_cancel_task_endpoint(client, auth_header):
    create_response = client.post(
        "/api/v1/tasks",
        json={"description": "Cancel test task", "requires_approval": True},
        headers=auth_header
    )
    task_id = create_response.json()["id"]
    
    cancel_response = client.post(f"/api/v1/tasks/{task_id}/cancel", headers=auth_header)
    assert cancel_response.status_code == 200