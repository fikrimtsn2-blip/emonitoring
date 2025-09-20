import requests
import sys
from datetime import datetime, date
import json

class ThesisJournalAPITester:
    def __init__(self, base_url="https://thesisjournal.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tokens = {}  # Store tokens for different users
        self.users = {}   # Store user data
        self.tests_run = 0
        self.tests_passed = 0
        
        # Demo accounts from the system
        self.demo_accounts = {
            "admin": {"username": "admin", "password": "admin123"},
            "dekan": {"username": "dekan", "password": "dekan123"},
            "kaprodi_ti": {"username": "kaprodi_ti", "password": "kaprodi123"},
            "kaprodi_si": {"username": "kaprodi_si", "password": "kaprodi123"},
            "dosen1": {"username": "19850101", "password": "dosen123"},
            "dosen2": {"username": "19860201", "password": "dosen123"},
            "mahasiswa1": {"username": "2020001", "password": "mhs123"},
            "mahasiswa2": {"username": "2020002", "password": "mhs123"},
            "mahasiswa3": {"username": "2021001", "password": "mhs123"}
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, user_type=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        # Add authorization if user_type is specified
        if user_type and user_type in self.tokens:
            headers['Authorization'] = f'Bearer {self.tokens[user_type]}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if user_type:
            print(f"   User: {user_type}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 200:
                        print(f"   Response: {response_data}")
                    elif isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                except:
                    print(f"   Response: Non-JSON or large response")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text[:200]}")

            return success, response.json() if response.content else {}

        except requests.exceptions.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_init_dummy_data(self):
        """Initialize dummy data"""
        print("\n" + "="*60)
        print("INITIALIZING DUMMY DATA")
        print("="*60)
        
        success, response = self.run_test(
            "Initialize Dummy Data",
            "POST",
            "init-dummy-data",
            200
        )
        return success

    def test_authentication(self):
        """Test authentication for all user roles"""
        print("\n" + "="*60)
        print("TESTING AUTHENTICATION")
        print("="*60)
        
        auth_success = True
        
        for user_type, credentials in self.demo_accounts.items():
            success, response = self.run_test(
                f"Login {user_type}",
                "POST",
                "auth/login",
                200,
                data=credentials
            )
            
            if success and 'access_token' in response:
                self.tokens[user_type] = response['access_token']
                self.users[user_type] = response['user']
                print(f"   Token stored for {user_type}")
            else:
                auth_success = False
                print(f"   Failed to get token for {user_type}")
        
        return auth_success

    def test_admin_endpoints(self):
        """Test admin-specific endpoints"""
        print("\n" + "="*60)
        print("TESTING ADMIN ENDPOINTS")
        print("="*60)
        
        if 'admin' not in self.tokens:
            print("❌ Admin token not available, skipping admin tests")
            return False
        
        # Test admin dashboard
        self.run_test(
            "Admin Dashboard",
            "GET",
            "dashboard/admin",
            200,
            user_type="admin"
        )
        
        # Test get program studi
        self.run_test(
            "Get Program Studi",
            "GET",
            "program-studi",
            200,
            user_type="admin"
        )
        
        # Test create program studi
        new_prodi_data = {"nama_prodi": "Test Program Studi"}
        success, response = self.run_test(
            "Create Program Studi",
            "POST",
            "program-studi",
            200,
            data=new_prodi_data,
            user_type="admin"
        )
        
        # Test get users
        self.run_test(
            "Get Users",
            "GET",
            "users",
            200,
            user_type="admin"
        )
        
        # Test create user
        new_user_data = {
            "username": f"test_user_{datetime.now().strftime('%H%M%S')}",
            "password": "testpass123",
            "nama": "Test User",
            "role": "Mahasiswa",
            "angkatan": "2024",
            "program_studi_id": "ps1"
        }
        self.run_test(
            "Create User",
            "POST",
            "users",
            200,
            data=new_user_data,
            user_type="admin"
        )
        
        return True

    def test_mahasiswa_endpoints(self):
        """Test mahasiswa-specific endpoints"""
        print("\n" + "="*60)
        print("TESTING MAHASISWA ENDPOINTS")
        print("="*60)
        
        if 'mahasiswa1' not in self.tokens:
            print("❌ Mahasiswa token not available, skipping mahasiswa tests")
            return False
        
        # Test mahasiswa dashboard
        self.run_test(
            "Mahasiswa Dashboard",
            "GET",
            "dashboard/mahasiswa",
            200,
            user_type="mahasiswa1"
        )
        
        # Test get my skripsi
        self.run_test(
            "Get My Skripsi",
            "GET",
            "skripsi/my",
            200,
            user_type="mahasiswa1"
        )
        
        # Test get my bimbingan logs
        self.run_test(
            "Get My Bimbingan Logs",
            "GET",
            "bimbingan-log/my",
            200,
            user_type="mahasiswa1"
        )
        
        # Test get pembimbing options
        self.run_test(
            "Get Pembimbing Options",
            "GET",
            "dosen/pembimbing",
            200,
            user_type="mahasiswa1"
        )
        
        # Test create bimbingan log (if student has pembimbing)
        bimbingan_data = {
            "dosen_id": "u5",  # Dr. Ahmad Dosen
            "tanggal": date.today().isoformat(),
            "isi_bimbingan": "Test bimbingan log dari API test",
            "pembimbing_ke": 1
        }
        self.run_test(
            "Create Bimbingan Log",
            "POST",
            "bimbingan-log",
            200,
            data=bimbingan_data,
            user_type="mahasiswa1"
        )
        
        return True

    def test_unauthorized_access(self):
        """Test unauthorized access scenarios"""
        print("\n" + "="*60)
        print("TESTING UNAUTHORIZED ACCESS")
        print("="*60)
        
        # Test accessing admin endpoint with mahasiswa token
        self.run_test(
            "Mahasiswa accessing Admin Dashboard (should fail)",
            "GET",
            "dashboard/admin",
            403,
            user_type="mahasiswa1"
        )
        
        # Test accessing mahasiswa endpoint with admin token
        self.run_test(
            "Admin accessing Mahasiswa Dashboard (should fail)",
            "GET",
            "dashboard/mahasiswa",
            403,
            user_type="admin"
        )
        
        # Test accessing protected endpoint without token
        self.run_test(
            "Access without token (should fail)",
            "GET",
            "dashboard/admin",
            401
        )
        
        return True

    def test_role_based_access(self):
        """Test role-based access for different user types"""
        print("\n" + "="*60)
        print("TESTING ROLE-BASED ACCESS")
        print("="*60)
        
        # Test each role accessing their appropriate endpoints
        role_tests = [
            ("dekan", "dashboard/admin", 403),  # Dekan shouldn't access admin dashboard
            ("kaprodi_ti", "dashboard/admin", 403),  # Kaprodi shouldn't access admin dashboard
            ("dosen1", "dashboard/admin", 403),  # Dosen shouldn't access admin dashboard
        ]
        
        for user_type, endpoint, expected_status in role_tests:
            if user_type in self.tokens:
                self.run_test(
                    f"{user_type} accessing {endpoint}",
                    "GET",
                    endpoint,
                    expected_status,
                    user_type=user_type
                )
        
        return True

    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting E-Monitoring Jurnal Bimbingan Skripsi API Tests")
        print(f"🌐 Testing against: {self.base_url}")
        print("="*80)
        
        # Initialize dummy data first
        if not self.test_init_dummy_data():
            print("❌ Failed to initialize dummy data, continuing with existing data...")
        
        # Test authentication
        if not self.test_authentication():
            print("❌ Authentication failed, stopping tests")
            return 1
        
        # Test different endpoints
        self.test_admin_endpoints()
        self.test_mahasiswa_endpoints()
        self.test_unauthorized_access()
        self.test_role_based_access()
        
        # Print final results
        print("\n" + "="*80)
        print("📊 FINAL TEST RESULTS")
        print("="*80)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1

def main():
    tester = ThesisJournalAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())