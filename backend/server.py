from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date
from passlib.context import CryptContext
import jwt
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-here')
ALGORITHM = "HS256"

# Create the main app without a prefix
app = FastAPI(title="E-Monitoring Jurnal Bimbingan Skripsi")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class UserRole(str, Enum):
    ADMIN = "Admin"
    DEKAN = "Dekan"
    KAPRODI = "Kaprodi"
    DOSEN = "Dosen"
    MAHASISWA = "Mahasiswa"

class SkripsiStatus(str, Enum):
    PENGAJUAN_JUDUL = "Pengajuan Judul"
    BIMBINGAN = "Bimbingan"
    REVISI = "Revisi"
    SELESAI = "Selesai"

# Pydantic Models
class ProgramStudi(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nama_prodi: str

class ProgramStudiCreate(BaseModel):
    nama_prodi: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    nama: str
    role: UserRole
    angkatan: Optional[str] = None
    program_studi_id: Optional[str] = None
    program_studi_nama: Optional[str] = None

class UserCreate(BaseModel):
    username: str
    password: str
    nama: str
    role: UserRole
    angkatan: Optional[str] = None
    program_studi_id: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: User

class Skripsi(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mahasiswa_id: str
    mahasiswa_nama: str
    judul: str
    status: SkripsiStatus
    pembimbing_1_id: Optional[str] = None
    pembimbing_1_nama: Optional[str] = None
    pembimbing_2_id: Optional[str] = None
    pembimbing_2_nama: Optional[str] = None
    program_studi_id: str
    angkatan: str

class SkripsiCreate(BaseModel):
    judul: str

class SkripsiUpdate(BaseModel):
    judul: Optional[str] = None
    status: Optional[SkripsiStatus] = None
    pembimbing_1_id: Optional[str] = None
    pembimbing_2_id: Optional[str] = None

class BimbinganLog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mahasiswa_id: str
    mahasiswa_nama: str
    dosen_id: str
    dosen_nama: str
    tanggal: date
    isi_bimbingan: str
    pembimbing_ke: int
    program_studi_id: str
    angkatan: str

class BimbinganLogCreate(BaseModel):
    dosen_id: str
    tanggal: date
    isi_bimbingan: str
    pembimbing_ke: int

class BimbinganLogUpdate(BaseModel):
    tanggal: Optional[date] = None
    isi_bimbingan: Optional[str] = None

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, date):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item, dict):
        for key, value in item.items():
            if key == 'tanggal' and isinstance(value, str):
                try:
                    item[key] = datetime.fromisoformat(value).date()
                except:
                    pass
    return item

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"username": username})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        # Get program studi name
        if user.get('program_studi_id'):
            prodi = await db.program_studi.find_one({"id": user['program_studi_id']})
            user['program_studi_nama'] = prodi['nama_prodi'] if prodi else None
        
        return User(**user)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# Authentication routes
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"username": user_data.username})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    # Get program studi name
    if user.get('program_studi_id'):
        prodi = await db.program_studi.find_one({"id": user['program_studi_id']})
        user['program_studi_nama'] = prodi['nama_prodi'] if prodi else None
    
    access_token = create_access_token(data={"sub": user["username"]})
    user_obj = User(**user)
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_obj
    )

# Program Studi routes
@api_router.get("/program-studi", response_model=List[ProgramStudi])
async def get_program_studi(current_user: User = Depends(get_current_user)):
    program_studi_list = await db.program_studi.find().to_list(1000)
    return [ProgramStudi(**ps) for ps in program_studi_list]

@api_router.post("/program-studi", response_model=ProgramStudi)
async def create_program_studi(prodi_data: ProgramStudiCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    prodi_dict = prodi_data.dict()
    prodi_obj = ProgramStudi(**prodi_dict)
    await db.program_studi.insert_one(prodi_obj.dict())
    return prodi_obj

# User routes
@api_router.get("/users", response_model=List[User])
async def get_users(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    users = await db.users.find().to_list(1000)
    result = []
    for user in users:
        if user.get('program_studi_id'):
            prodi = await db.program_studi.find_one({"id": user['program_studi_id']})
            user['program_studi_nama'] = prodi['nama_prodi'] if prodi else None
        result.append(User(**user))
    return result

@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    # Check if username exists
    existing_user = await db.users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username sudah digunakan")
    
    user_dict = user_data.dict()
    user_dict['password'] = get_password_hash(user_data.password)
    user_obj = User(**user_dict)
    await db.users.insert_one(user_obj.dict())
    
    # Get program studi name for response
    if user_obj.program_studi_id:
        prodi = await db.program_studi.find_one({"id": user_obj.program_studi_id})
        user_obj.program_studi_nama = prodi['nama_prodi'] if prodi else None
    
    return user_obj

# Skripsi routes
@api_router.get("/skripsi/my", response_model=Optional[Skripsi])
async def get_my_skripsi(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    skripsi = await db.skripsi.find_one({"mahasiswa_id": current_user.id})
    if not skripsi:
        return None
    
    # Get pembimbing names
    if skripsi.get('pembimbing_1_id'):
        p1 = await db.users.find_one({"id": skripsi['pembimbing_1_id']})
        skripsi['pembimbing_1_nama'] = p1['nama'] if p1 else None
    
    if skripsi.get('pembimbing_2_id'):
        p2 = await db.users.find_one({"id": skripsi['pembimbing_2_id']})
        skripsi['pembimbing_2_nama'] = p2['nama'] if p2 else None
    
    return Skripsi(**skripsi)

@api_router.post("/skripsi", response_model=Skripsi)
async def create_skripsi(skripsi_data: SkripsiCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    # Check if user already has skripsi
    existing = await db.skripsi.find_one({"mahasiswa_id": current_user.id})
    if existing:
        raise HTTPException(status_code=400, detail="Anda sudah memiliki skripsi")
    
    skripsi_dict = skripsi_data.dict()
    skripsi_dict.update({
        "mahasiswa_id": current_user.id,
        "mahasiswa_nama": current_user.nama,
        "status": SkripsiStatus.PENGAJUAN_JUDUL,
        "program_studi_id": current_user.program_studi_id,
        "angkatan": current_user.angkatan
    })
    
    skripsi_obj = Skripsi(**skripsi_dict)
    await db.skripsi.insert_one(skripsi_obj.dict())
    return skripsi_obj

@api_router.put("/skripsi/{skripsi_id}", response_model=Skripsi)
async def update_skripsi(skripsi_id: str, skripsi_data: SkripsiUpdate, current_user: User = Depends(get_current_user)):
    skripsi = await db.skripsi.find_one({"id": skripsi_id})
    if not skripsi:
        raise HTTPException(status_code=404, detail="Skripsi tidak ditemukan")
    
    # Check permissions
    if current_user.role == UserRole.MAHASISWA:
        if skripsi['mahasiswa_id'] != current_user.id:
            raise HTTPException(status_code=403, detail="Akses ditolak")
        # Mahasiswa can only update title
        if skripsi_data.status or skripsi_data.pembimbing_1_id or skripsi_data.pembimbing_2_id:
            raise HTTPException(status_code=403, detail="Mahasiswa hanya dapat mengubah judul")
    elif current_user.role == UserRole.KAPRODI:
        # Kaprodi can only update if it's in their prodi
        if skripsi['program_studi_id'] != current_user.program_studi_id:
            raise HTTPException(status_code=403, detail="Akses ditolak")
    else:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    update_data = {k: v for k, v in skripsi_data.dict().items() if v is not None}
    
    # Get pembimbing names if updating
    if 'pembimbing_1_id' in update_data:
        p1 = await db.users.find_one({"id": update_data['pembimbing_1_id']})
        update_data['pembimbing_1_nama'] = p1['nama'] if p1 else None
    
    if 'pembimbing_2_id' in update_data:
        p2 = await db.users.find_one({"id": update_data['pembimbing_2_id']})
        update_data['pembimbing_2_nama'] = p2['nama'] if p2 else None
    
    await db.skripsi.update_one({"id": skripsi_id}, {"$set": update_data})
    
    updated_skripsi = await db.skripsi.find_one({"id": skripsi_id})
    return Skripsi(**updated_skripsi)

# Bimbingan Log routes
@api_router.get("/bimbingan-log/my", response_model=List[BimbinganLog])
async def get_my_bimbingan_logs(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    logs = await db.bimbingan_log.find({"mahasiswa_id": current_user.id}).to_list(1000)
    result = []
    for log in logs:
        log = parse_from_mongo(log)
        result.append(BimbinganLog(**log))
    return result

@api_router.post("/bimbingan-log", response_model=BimbinganLog)
async def create_bimbingan_log(log_data: BimbinganLogCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    # Get dosen info
    dosen = await db.users.find_one({"id": log_data.dosen_id})
    if not dosen:
        raise HTTPException(status_code=404, detail="Dosen tidak ditemukan")
    
    log_dict = log_data.dict()
    log_dict.update({
        "mahasiswa_id": current_user.id,
        "mahasiswa_nama": current_user.nama,
        "dosen_nama": dosen['nama'],
        "program_studi_id": current_user.program_studi_id,
        "angkatan": current_user.angkatan
    })
    
    log_dict = prepare_for_mongo(log_dict)
    log_obj = BimbinganLog(**log_data.dict(), 
                          mahasiswa_id=current_user.id,
                          mahasiswa_nama=current_user.nama,
                          dosen_nama=dosen['nama'],
                          program_studi_id=current_user.program_studi_id,
                          angkatan=current_user.angkatan)
    
    await db.bimbingan_log.insert_one(prepare_for_mongo(log_obj.dict()))
    return log_obj

# Dashboard data
@api_router.get("/dashboard/admin")
async def get_admin_dashboard(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    total_prodi = await db.program_studi.count_documents({})
    total_dosen = await db.users.count_documents({"role": "Dosen"})
    total_mahasiswa = await db.users.count_documents({"role": "Mahasiswa"})
    
    return {
        "total_program_studi": total_prodi,
        "total_dosen": total_dosen,
        "total_mahasiswa": total_mahasiswa
    }

@api_router.get("/dashboard/mahasiswa")
async def get_mahasiswa_dashboard(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    # Get skripsi info
    skripsi = await db.skripsi.find_one({"mahasiswa_id": current_user.id})
    
    skripsi_info = None
    if skripsi:
        # Get pembimbing names
        p1_nama = None
        p2_nama = None
        if skripsi.get('pembimbing_1_id'):
            p1 = await db.users.find_one({"id": skripsi['pembimbing_1_id']})
            p1_nama = p1['nama'] if p1 else None
        if skripsi.get('pembimbing_2_id'):
            p2 = await db.users.find_one({"id": skripsi['pembimbing_2_id']})
            p2_nama = p2['nama'] if p2 else None
        
        skripsi_info = {
            "judul": skripsi['judul'],
            "status": skripsi['status'],
            "pembimbing_1": p1_nama,
            "pembimbing_2": p2_nama
        }
    
    # Get current month bimbingan logs
    current_month = datetime.now(timezone.utc).strftime('%Y-%m')
    logs = await db.bimbingan_log.find({
        "mahasiswa_id": current_user.id,
        "tanggal": {"$regex": f"^{current_month}"}
    }).to_list(1000)
    
    logs_data = []
    for log in logs:
        log = parse_from_mongo(log)
        logs_data.append({
            "tanggal": log['tanggal'],
            "isi_bimbingan": log['isi_bimbingan'],
            "dosen_nama": log['dosen_nama']
        })
    
    return {
        "nama": current_user.nama,
        "nim": current_user.username,
        "program_studi": current_user.program_studi_nama,
        "skripsi": skripsi_info,
        "bimbingan_bulan_ini": logs_data
    }

# Get dosen list for mahasiswa
@api_router.get("/dosen/pembimbing", response_model=List[User])
async def get_pembimbing_options(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.MAHASISWA:
        raise HTTPException(status_code=403, detail="Akses ditolak")
    
    # Get student's skripsi to find their pembimbing
    skripsi = await db.skripsi.find_one({"mahasiswa_id": current_user.id})
    if not skripsi:
        raise HTTPException(status_code=404, detail="Skripsi belum diajukan")
    
    pembimbing_ids = []
    if skripsi.get('pembimbing_1_id'):
        pembimbing_ids.append(skripsi['pembimbing_1_id'])
    if skripsi.get('pembimbing_2_id'):
        pembimbing_ids.append(skripsi['pembimbing_2_id'])
    
    if not pembimbing_ids:
        return []
    
    dosen_list = await db.users.find({
        "id": {"$in": pembimbing_ids},
        "role": "Dosen"
    }).to_list(1000)
    
    return [User(**dosen) for dosen in dosen_list]

# Initialize with dummy data
@api_router.post("/init-dummy-data")
async def init_dummy_data():
    # Clear existing data
    await db.program_studi.delete_many({})
    await db.users.delete_many({})
    await db.skripsi.delete_many({})
    await db.bimbingan_log.delete_many({})
    
    # Create Program Studi
    program_studi_data = [
        {"id": "ps1", "nama_prodi": "Teknik Informatika"},
        {"id": "ps2", "nama_prodi": "Sistem Informasi"},
        {"id": "ps3", "nama_prodi": "Pendidikan Agama Islam"},
        {"id": "ps4", "nama_prodi": "Ekonomi Syariah"},
        {"id": "ps5", "nama_prodi": "Hukum Keluarga Islam"}
    ]
    
    for ps in program_studi_data:
        await db.program_studi.insert_one(ps)
    
    # Create Users
    users_data = [
        # Admin
        {"id": "u1", "username": "admin", "password": get_password_hash("admin123"), "nama": "Administrator", "role": "Admin"},
        
        # Dekan
        {"id": "u2", "username": "dekan", "password": get_password_hash("dekan123"), "nama": "Prof. Dr. Ahmad Dekan", "role": "Dekan"},
        
        # Kaprodi
        {"id": "u3", "username": "kaprodi_ti", "password": get_password_hash("kaprodi123"), "nama": "Dr. Budi Kaprodi TI", "role": "Kaprodi", "program_studi_id": "ps1"},
        {"id": "u4", "username": "kaprodi_si", "password": get_password_hash("kaprodi123"), "nama": "Dr. Sari Kaprodi SI", "role": "Kaprodi", "program_studi_id": "ps2"},
        
        # Dosen
        {"id": "u5", "username": "19850101", "password": get_password_hash("dosen123"), "nama": "Dr. Ahmad Dosen", "role": "Dosen", "program_studi_id": "ps1"},
        {"id": "u6", "username": "19860201", "password": get_password_hash("dosen123"), "nama": "Dr. Siti Dosen", "role": "Dosen", "program_studi_id": "ps1"},
        {"id": "u7", "username": "19870301", "password": get_password_hash("dosen123"), "nama": "Dr. Andi Dosen", "role": "Dosen", "program_studi_id": "ps2"},
        {"id": "u8", "username": "19880401", "password": get_password_hash("dosen123"), "nama": "Dr. Rina Dosen", "role": "Dosen", "program_studi_id": "ps2"},
        
        # Mahasiswa
        {"id": "u9", "username": "2020001", "password": get_password_hash("mhs123"), "nama": "Andi Mahasiswa", "role": "Mahasiswa", "angkatan": "2020", "program_studi_id": "ps1"},
        {"id": "u10", "username": "2020002", "password": get_password_hash("mhs123"), "nama": "Budi Mahasiswa", "role": "Mahasiswa", "angkatan": "2020", "program_studi_id": "ps1"},
        {"id": "u11", "username": "2021001", "password": get_password_hash("mhs123"), "nama": "Citra Mahasiswa", "role": "Mahasiswa", "angkatan": "2021", "program_studi_id": "ps2"},
        {"id": "u12", "username": "2021002", "password": get_password_hash("mhs123"), "nama": "Dina Mahasiswa", "role": "Mahasiswa", "angkatan": "2021", "program_studi_id": "ps2"},
        {"id": "u13", "username": "2022001", "password": get_password_hash("mhs123"), "nama": "Eko Mahasiswa", "role": "Mahasiswa", "angkatan": "2022", "program_studi_id": "ps1"},
    ]
    
    for user in users_data:
        await db.users.insert_one(user)
    
    # Create Skripsi
    skripsi_data = [
        {
            "id": "s1",
            "mahasiswa_id": "u9",
            "mahasiswa_nama": "Andi Mahasiswa",
            "judul": "Sistem Informasi Manajemen Perpustakaan Berbasis Web",
            "status": "Bimbingan",
            "pembimbing_1_id": "u5",
            "pembimbing_1_nama": "Dr. Ahmad Dosen",
            "pembimbing_2_id": "u6",
            "pembimbing_2_nama": "Dr. Siti Dosen",
            "program_studi_id": "ps1",
            "angkatan": "2020"
        },
        {
            "id": "s2",
            "mahasiswa_id": "u10",
            "mahasiswa_nama": "Budi Mahasiswa",
            "judul": "Aplikasi Mobile E-Learning dengan Gamifikasi",
            "status": "Pengajuan Judul",
            "program_studi_id": "ps1",
            "angkatan": "2020"
        },
        {
            "id": "s3",
            "mahasiswa_id": "u11",
            "mahasiswa_nama": "Citra Mahasiswa",
            "judul": "Dashboard Analytics untuk Monitoring Kinerja Bisnis",
            "status": "Bimbingan",
            "pembimbing_1_id": "u7",
            "pembimbing_1_nama": "Dr. Andi Dosen",
            "pembimbing_2_id": "u8",
            "pembimbing_2_nama": "Dr. Rina Dosen",
            "program_studi_id": "ps2",
            "angkatan": "2021"
        }
    ]
    
    for skripsi in skripsi_data:
        await db.skripsi.insert_one(skripsi)
    
    # Create Bimbingan Logs
    bimbingan_logs = [
        {
            "id": "bl1",
            "mahasiswa_id": "u9",
            "mahasiswa_nama": "Andi Mahasiswa",
            "dosen_id": "u5",
            "dosen_nama": "Dr. Ahmad Dosen",
            "tanggal": "2024-12-01",
            "isi_bimbingan": "Diskusi mengenai requirement analysis dan use case diagram untuk sistem perpustakaan",
            "pembimbing_ke": 1,
            "program_studi_id": "ps1",
            "angkatan": "2020"
        },
        {
            "id": "bl2",
            "mahasiswa_id": "u9",
            "mahasiswa_nama": "Andi Mahasiswa",
            "dosen_id": "u6",
            "dosen_nama": "Dr. Siti Dosen",
            "tanggal": "2024-12-05",
            "isi_bimbingan": "Review database design dan ERD untuk sistem perpustakaan",
            "pembimbing_ke": 2,
            "program_studi_id": "ps1",
            "angkatan": "2020"
        },
        {
            "id": "bl3",
            "mahasiswa_id": "u11",
            "mahasiswa_nama": "Citra Mahasiswa",
            "dosen_id": "u7",
            "dosen_nama": "Dr. Andi Dosen",
            "tanggal": "2024-12-03",
            "isi_bimbingan": "Pembahasan metodologi penelitian untuk dashboard analytics",
            "pembimbing_ke": 1,
            "program_studi_id": "ps2",
            "angkatan": "2021"
        }
    ]
    
    for log in bimbingan_logs:
        await db.bimbingan_log.insert_one(log)
    
    return {"message": "Data dummy berhasil diinisialisasi"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()