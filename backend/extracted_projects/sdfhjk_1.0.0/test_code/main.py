from fastapi import FastAPI, HTTPException

app = FastAPI()

# Thappu 1: Secret key-ah code-laye direct-ah kuduthurukom (Security violation)
JWT_SECRET_KEY = "super-secret-hardcoded-jwt-key-12345"

@app.post("/auth/login")
def login(username: str, password: str):
    # Ithu mattum thaan correct-ah irukku
    if username == "admin" and password == "secret":
        return {"access_token": "token-123"}
    raise HTTPException(status_code=401, detail="Invalid")

@app.post("/auth/register")
def register(username: str, password: str):
    # Thappu 2: Bcrypt hashing use pannala, normal hash() use pannirukom
    return {"message": "User registered", "stored_hash": hash(password)}

# Thappu 3: Rate limiting middleware code-laye illa (Missing)