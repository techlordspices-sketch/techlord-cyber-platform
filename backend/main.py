from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta
from typing import Optional
import hashlib
import socket
import requests
from urllib.parse import quote
from jose import JWTError, jwt
from pydantic import BaseModel

# ==================== CONFIGURATION ====================
SECRET_KEY = "techlord-super-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# ==================== CREATE FASTAPI APP ====================
app = FastAPI(title="Tech Lord Cyber Platform", version="2.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# ==================== DATABASE (In-memory) ====================
fake_users_db = {}
scan_history = {}

def hash_password(password: str) -> str:
    """Simple password hashing"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain: str, hashed: str) -> bool:
    """Verify password"""
    return hash_password(plain) == hashed

def create_access_token(data: dict):
    """Create JWT token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user from token"""
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== MODELS ====================
class User(BaseModel):
    username: str
    password: str

# ==================== AUTH ENDPOINTS ====================
@app.post("/api/auth/register")
def register(user: User):
    """Register a new user"""
    if user.username in fake_users_db:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    fake_users_db[user.username] = {
        "username": user.username,
        "password_hash": hash_password(user.password)
    }
    scan_history[user.username] = []
    
    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer", "username": user.username}

@app.post("/api/auth/login")
def login(user: User):
    """Login existing user"""
    db_user = fake_users_db.get(user.username)
    if not db_user or not verify_password(user.password, db_user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer", "username": user.username}

@app.get("/api/auth/verify")
def verify_token(current_user: str = Depends(get_current_user)):
    """Verify token is valid"""
    return {"valid": True, "username": current_user}

# ==================== TOOL ENDPOINTS ====================
@app.get("/api/health")
def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.get("/api/history")
def get_history(current_user: str = Depends(get_current_user)):
    """Get user's scan history"""
    user_scans = scan_history.get(current_user, [])
    return {"total": len(user_scans), "scans": user_scans[-20:]}

@app.post("/api/scan/port")
def scan_port(target: str, current_user: str = Depends(get_current_user)):
    """Scan common ports on a target"""
    
    common_ports = [21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 993, 995, 3306, 3389, 5432, 5900, 6379, 8080, 8443]
    
    port_names = {
        21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP", 53: "DNS",
        80: "HTTP", 110: "POP3", 143: "IMAP", 443: "HTTPS", 445: "SMB",
        993: "IMAPS", 995: "POP3S", 3306: "MySQL", 3389: "RDP",
        5432: "PostgreSQL", 5900: "VNC", 6379: "Redis", 8080: "HTTP-Alt", 8443: "HTTPS-Alt"
    }
    
    open_ports = []
    for port in common_ports:
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1)
            result = sock.connect_ex((target, port))
            sock.close()
            if result == 0:
                open_ports.append({"port": port, "service": port_names.get(port, "Unknown")})
        except:
            pass
    
    scan_history.setdefault(current_user, []).append({
        "tool": "port_scanner",
        "target": target,
        "result": open_ports,
        "time": datetime.now().isoformat()
    })
    
    return {"target": target, "open_ports": open_ports, "count": len(open_ports)}

@app.post("/api/scan/hash")
def crack_hash(hash_value: str, current_user: str = Depends(get_current_user)):
    """Crack a hash using common passwords"""
    
    test_passwords = [
        "password", "123456", "123456789", "qwerty", "abc123", "monkey",
        "letmein", "dragon", "baseball", "iloveyou", "trustno1", "sunshine",
        "master", "hello", "football", "welcome", "admin", "login",
        "secret", "admin123", "password123", "techlord", "hacker"
    ]
    
    hash_type = "unknown"
    if len(hash_value) == 32:
        hash_type = "MD5"
    elif len(hash_value) == 40:
        hash_type = "SHA1"
    elif len(hash_value) == 64:
        hash_type = "SHA256"
    
    password_found = None
    for test_word in test_passwords:
        if hash_type == "MD5" and hashlib.md5(test_word.encode()).hexdigest() == hash_value:
            password_found = test_word
            break
        elif hash_type == "SHA1" and hashlib.sha1(test_word.encode()).hexdigest() == hash_value:
            password_found = test_word
            break
        elif hash_type == "SHA256" and hashlib.sha256(test_word.encode()).hexdigest() == hash_value:
            password_found = test_word
            break
    
    scan_history.setdefault(current_user, []).append({
        "tool": "hash_cracker",
        "target": hash_value[:20],
        "result": password_found or "Not found",
        "time": datetime.now().isoformat()
    })
    
    return {"hash": hash_value, "type": hash_type, "password_found": password_found}

@app.post("/api/scan/subdomain")
def scan_subdomain(domain: str, current_user: str = Depends(get_current_user)):
    """Find subdomains"""
    
    common_subdomains = [
        "www", "mail", "ftp", "webmail", "smtp", "pop", "ns1", "cpanel",
        "whm", "autodiscover", "imap", "test", "blog", "dev", "admin", "forum",
        "news", "vpn", "support", "mobile", "docs", "beta", "shop", "secure",
        "demo", "wiki", "web", "media", "email", "images", "download", "api"
    ]
    
    found = []
    for sub in common_subdomains:
        try:
            full_domain = f"{sub}.{domain}"
            ip = socket.gethostbyname(full_domain)
            found.append({"subdomain": full_domain, "ip": ip})
        except:
            pass
    
    scan_history.setdefault(current_user, []).append({
        "tool": "subdomain_finder",
        "target": domain,
        "result": found,
        "time": datetime.now().isoformat()
    })
    
    return {"domain": domain, "found": found, "count": len(found)}

@app.post("/api/ai/image")
def generate_ai_image(prompt: str, style: str = "default", current_user: str = Depends(get_current_user)):
    """Generate AI image URL"""
    
    encoded_prompt = quote(prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded_prompt}"
    
    scan_history.setdefault(current_user, []).append({
        "tool": "ai_image",
        "target": prompt[:30],
        "result": url,
        "time": datetime.now().isoformat()
    })
    
    return {"prompt": prompt, "style": style, "image_url": url}

@app.post("/api/scan/url")
def scan_url(url: str, current_user: str = Depends(get_current_user)):
    """Check if a URL is safe"""
    
    result = {"url": url, "status_code": None, "safe": None, "error": None}
    
    try:
        response = requests.get(url, timeout=10, verify=False)
        result["status_code"] = response.status_code
        result["safe"] = response.status_code < 400
        result["server"] = response.headers.get("server", "Unknown")
    except Exception as e:
        result["safe"] = False
        result["error"] = str(e)[:100]
    
    scan_history.setdefault(current_user, []).append({
        "tool": "url_scanner",
        "target": url[:50],
        "result": result,
        "time": datetime.now().isoformat()
    })
    
    return result

@app.post("/api/lookup/phone")
def lookup_phone(number: str, current_user: str = Depends(get_current_user)):
    """Get basic phone number information"""
    
    country_codes = {
        "+1": "USA/Canada", "+44": "UK", "+91": "India", "+234": "Nigeria",
        "+233": "Ghana", "+27": "South Africa", "+61": "Australia", "+49": "Germany"
    }
    
    country = "Unknown"
    for code, name in country_codes.items():
        if number.startswith(code):
            country = name
            break
    
    scan_history.setdefault(current_user, []).append({
        "tool": "phone_lookup",
        "target": number,
        "result": {"country": country},
        "time": datetime.now().isoformat()
    })
    
    return {"number": number, "country": country, "length": len(number), "is_valid": len(number) >= 10}

if __name__ == "__main__":
    import uvicorn
    print("🔥 TECH LORD CYBER PLATFORM API 🔥")
    print("Tools: Port Scanner, Hash Cracker, Subdomain Finder, AI Image, URL Scanner, Phone Lookup")
    uvicorn.run(app, host="0.0.0.0", port=8000)