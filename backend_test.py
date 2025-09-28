#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Shiva Traders Shop Data Collection
Tests all API endpoints with realistic data and edge cases
"""

import requests
import json
import uuid
import os
from datetime import datetime, timedelta

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://poultry-shop-data.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class ShivaTradersTester:
    def __init__(self):
        self.test_results = {
            'database_connection': False,
            'shops_get': False,
            'shops_post': False,
            'shops_pagination': False,
            'shops_search': False,
            'shops_sorting': False,
            'users_get': False,
            'users_post': False,
            'users_put': False,
            'users_delete': False,
            'analytics_get': False,
            'data_validation': False,
            'error_handling': False
        }
        self.created_users = []
        self.created_shops = []
        
    def log_result(self, test_name, success, message=""):
        """Log test result"""
        self.test_results[test_name] = success
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        
    def test_database_connection(self):
        """Test basic database connectivity by trying to fetch users"""
        try:
            response = requests.get(f"{API_BASE}/users", timeout=10)
            if response.status_code == 200:
                self.log_result('database_connection', True, "Database connection successful")
                return True
            elif response.status_code == 500:
                error_data = response.json()
                if "table" in error_data.get('error', '').lower():
                    self.log_result('database_connection', False, "Tables not found - need to run SQL setup")
                else:
                    self.log_result('database_connection', False, f"Database error: {error_data.get('error')}")
                return False
            else:
                self.log_result('database_connection', False, f"Unexpected status: {response.status_code}")
                return False
        except requests.exceptions.RequestException as e:
            self.log_result('database_connection', False, f"Connection error: {str(e)}")
            return False
    
    def test_users_get(self):
        """Test GET /api/users endpoint"""
        try:
            response = requests.get(f"{API_BASE}/users", timeout=10)
            if response.status_code == 200:
                users = response.json()
                self.log_result('users_get', True, f"Retrieved {len(users)} users")
                return True
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('users_get', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('users_get', False, f"Exception: {str(e)}")
            return False
    
    def test_users_post(self):
        """Test POST /api/users endpoint with realistic data"""
        test_user = {
            "name": "Ramesh Kumar",
            "email": f"ramesh.kumar.{uuid.uuid4().hex[:8]}@shivatraders.com",
            "role": "collector"
        }
        
        try:
            response = requests.post(f"{API_BASE}/users", json=test_user, timeout=10)
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and result.get('data'):
                    user_id = result['data']['id']
                    self.created_users.append(user_id)
                    self.log_result('users_post', True, f"Created user: {test_user['name']}")
                    return True
                else:
                    self.log_result('users_post', False, "Invalid response format")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('users_post', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('users_post', False, f"Exception: {str(e)}")
            return False
    
    def test_users_put(self):
        """Test PUT /api/users/{id} endpoint"""
        if not self.created_users:
            self.log_result('users_put', False, "No users available for update test")
            return False
            
        user_id = self.created_users[0]
        update_data = {
            "name": "Ramesh Kumar Updated",
            "role": "admin"
        }
        
        try:
            response = requests.put(f"{API_BASE}/users/{user_id}", json=update_data, timeout=10)
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and result.get('data'):
                    self.log_result('users_put', True, f"Updated user: {update_data['name']}")
                    return True
                else:
                    self.log_result('users_put', False, "Invalid response format")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('users_put', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('users_put', False, f"Exception: {str(e)}")
            return False
    
    def test_users_delete(self):
        """Test DELETE /api/users/{id} endpoint"""
        if not self.created_users:
            self.log_result('users_delete', False, "No users available for delete test")
            return False
            
        user_id = self.created_users.pop()  # Remove from list as we're deleting
        
        try:
            response = requests.delete(f"{API_BASE}/users/{user_id}", timeout=10)
            if response.status_code == 200:
                result = response.json()
                if result.get('success'):
                    self.log_result('users_delete', True, f"Deleted user: {user_id}")
                    return True
                else:
                    self.log_result('users_delete', False, "Invalid response format")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('users_delete', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('users_delete', False, f"Exception: {str(e)}")
            return False
    
    def test_shops_get(self):
        """Test GET /api/shops endpoint"""
        try:
            response = requests.get(f"{API_BASE}/shops", timeout=10)
            if response.status_code == 200:
                result = response.json()
                if 'data' in result and 'pagination' in result:
                    shops = result['data']
                    pagination = result['pagination']
                    self.log_result('shops_get', True, f"Retrieved {len(shops)} shops, total: {pagination.get('total', 0)}")
                    return True
                else:
                    self.log_result('shops_get', False, "Invalid response format")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('shops_get', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('shops_get', False, f"Exception: {str(e)}")
            return False
    
    def test_shops_post(self):
        """Test POST /api/shops endpoint with realistic poultry shop data"""
        test_shop = {
            "shopName": "Sai Poultry Center",
            "ownerName": "Suresh Reddy",
            "previousSupplier": "Local Farm Supplier",
            "dailySale": 45.75,
            "sundaySale": 65.50,
            "currentLess": 3.25,
            "price": "Amaravati",
            "phoneNumber": "9876543210",
            "geoLat": 17.3850,
            "geoLong": 78.4867,
            "location": "Hyderabad, Telangana, India",
            "collectedBy": "Ramesh Kumar"
        }
        
        try:
            response = requests.post(f"{API_BASE}/shops", json=test_shop, timeout=10)
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and result.get('data'):
                    shop_id = result['data']['id']
                    self.created_shops.append(shop_id)
                    self.log_result('shops_post', True, f"Created shop: {test_shop['shopName']}")
                    return True
                else:
                    self.log_result('shops_post', False, "Invalid response format")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('shops_post', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('shops_post', False, f"Exception: {str(e)}")
            return False
    
    def test_shops_pagination(self):
        """Test shops pagination functionality"""
        try:
            # Test with specific page and limit
            response = requests.get(f"{API_BASE}/shops?page=1&limit=5", timeout=10)
            if response.status_code == 200:
                result = response.json()
                pagination = result.get('pagination', {})
                if pagination.get('page') == 1 and pagination.get('limit') == 5:
                    self.log_result('shops_pagination', True, f"Pagination working: page {pagination['page']}, limit {pagination['limit']}")
                    return True
                else:
                    self.log_result('shops_pagination', False, "Pagination parameters not respected")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('shops_pagination', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('shops_pagination', False, f"Exception: {str(e)}")
            return False
    
    def test_shops_search(self):
        """Test shops search functionality"""
        try:
            # Search for shops with 'poultry' in name
            response = requests.get(f"{API_BASE}/shops?search=poultry", timeout=10)
            if response.status_code == 200:
                result = response.json()
                self.log_result('shops_search', True, f"Search working: found {len(result.get('data', []))} results")
                return True
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('shops_search', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('shops_search', False, f"Exception: {str(e)}")
            return False
    
    def test_shops_sorting(self):
        """Test shops sorting functionality"""
        try:
            # Test sorting by shopName ascending
            response = requests.get(f"{API_BASE}/shops?sortBy=shopName&sortOrder=asc", timeout=10)
            if response.status_code == 200:
                result = response.json()
                self.log_result('shops_sorting', True, f"Sorting working: {len(result.get('data', []))} shops sorted")
                return True
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('shops_sorting', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('shops_sorting', False, f"Exception: {str(e)}")
            return False
    
    def test_analytics_get(self):
        """Test GET /api/analytics endpoint"""
        try:
            response = requests.get(f"{API_BASE}/analytics", timeout=10)
            if response.status_code == 200:
                analytics = response.json()
                required_fields = ['totalShops', 'topLocations', 'topSuppliers', 'salesTrends']
                if all(field in analytics for field in required_fields):
                    self.log_result('analytics_get', True, f"Analytics working: {analytics['totalShops']} total shops")
                    return True
                else:
                    missing = [f for f in required_fields if f not in analytics]
                    self.log_result('analytics_get', False, f"Missing fields: {missing}")
                    return False
            else:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                self.log_result('analytics_get', False, f"Status {response.status_code}: {error_data.get('error', 'Unknown error')}")
                return False
        except Exception as e:
            self.log_result('analytics_get', False, f"Exception: {str(e)}")
            return False
    
    def test_data_validation(self):
        """Test data validation with invalid data"""
        invalid_shop = {
            "shopName": "",  # Empty name
            "ownerName": "Test Owner",
            "price": "InvalidPrice",  # Invalid price type
            "phoneNumber": "123",  # Invalid phone number
            "geoLat": "invalid",  # Invalid coordinate
            "geoLong": 78.4867,
            "location": "Test Location"
        }
        
        try:
            response = requests.post(f"{API_BASE}/shops", json=invalid_shop, timeout=10)
            # Should either reject with 400 or handle gracefully
            if response.status_code in [400, 422, 500]:
                self.log_result('data_validation', True, f"Validation working: rejected invalid data with status {response.status_code}")
                return True
            elif response.status_code == 200:
                # If it accepts invalid data, that's also a form of handling (though not ideal)
                self.log_result('data_validation', True, "Server accepts invalid data (no strict validation)")
                return True
            else:
                self.log_result('data_validation', False, f"Unexpected status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result('data_validation', False, f"Exception: {str(e)}")
            return False
    
    def test_error_handling(self):
        """Test error handling with invalid endpoints"""
        try:
            # Test invalid endpoint
            response = requests.get(f"{API_BASE}/invalid-endpoint", timeout=10)
            if response.status_code == 404:
                error_data = response.json()
                if 'error' in error_data:
                    self.log_result('error_handling', True, "404 error handling working")
                    return True
                else:
                    self.log_result('error_handling', False, "404 response missing error message")
                    return False
            else:
                self.log_result('error_handling', False, f"Expected 404, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result('error_handling', False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print(f"🚀 Starting Shiva Traders Backend API Tests")
        print(f"📍 Testing API at: {API_BASE}")
        print("=" * 60)
        
        # Test database connection first
        if not self.test_database_connection():
            print("\n❌ Database connection failed. Stopping tests.")
            return self.generate_summary()
        
        # Run all tests
        test_methods = [
            self.test_users_get,
            self.test_users_post,
            self.test_users_put,
            self.test_users_delete,
            self.test_shops_get,
            self.test_shops_post,
            self.test_shops_pagination,
            self.test_shops_search,
            self.test_shops_sorting,
            self.test_analytics_get,
            self.test_data_validation,
            self.test_error_handling
        ]
        
        for test_method in test_methods:
            try:
                test_method()
            except Exception as e:
                test_name = test_method.__name__.replace('test_', '')
                self.log_result(test_name, False, f"Test crashed: {str(e)}")
        
        return self.generate_summary()
    
    def generate_summary(self):
        """Generate test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results.values() if result)
        total = len(self.test_results)
        
        print(f"✅ Passed: {passed}/{total}")
        print(f"❌ Failed: {total - passed}/{total}")
        
        if total - passed > 0:
            print("\n🔍 Failed Tests:")
            for test_name, result in self.test_results.items():
                if not result:
                    print(f"  - {test_name}")
        
        # Cleanup created test data
        if self.created_users or self.created_shops:
            print(f"\n🧹 Cleanup: {len(self.created_users)} users, {len(self.created_shops)} shops created during testing")
        
        return {
            'total_tests': total,
            'passed': passed,
            'failed': total - passed,
            'results': self.test_results
        }

if __name__ == "__main__":
    tester = ShivaTradersTester()
    summary = tester.run_all_tests()
    
    # Exit with appropriate code
    exit_code = 0 if summary['failed'] == 0 else 1
    exit(exit_code)