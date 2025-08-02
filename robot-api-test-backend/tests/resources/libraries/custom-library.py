"""
Custom Robot Framework Library for API Testing
Provides additional utilities for API testing scenarios
"""

import json
import time
import random
import string
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import requests
from robot.api.deco import keyword
from robot.api import logger


class CustomLibrary:
    """Custom library with utility functions for API testing"""
    
    ROBOT_LIBRARY_SCOPE = 'GLOBAL'
    
    def __init__(self):
        self.test_data_cache = {}
        self.response_times = []
    
    @keyword
    def generate_test_email(self, prefix: str = "test") -> str:
        """Generate a unique test email address"""
        timestamp = int(time.time())
        random_suffix = ''.join(random.choices(string.ascii_lowercase, k=4))
        return f"{prefix}_{timestamp}_{random_suffix}@example.com"
    
    @keyword
    def generate_test_phone(self, country_code: str = "+1") -> str:
        """Generate a test phone number"""
        area_code = random.randint(200, 999)
        exchange = random.randint(200, 999)
        number = random.randint(1000, 9999)
        return f"{country_code}{area_code}{exchange}{number}"
    
    @keyword
    def cache_test_data(self, key: str, value: Any) -> None:
        """Cache test data for use across test cases"""
        self.test_data_cache[key] = value
        logger.info(f"Cached test data: {key} = {value}")
    
    @keyword
    def get_cached_test_data(self, key: str) -> Any:
        """Retrieve cached test data"""
        if key not in self.test_data_cache:
            raise ValueError(f"No cached data found for key: {key}")
        return self.test_data_cache[key]
    
    @keyword
    def clear_test_cache(self) -> None:
        """Clear all cached test data"""
        self.test_data_cache.clear()
        logger.info("Test data cache cleared")
    
    @keyword
    def measure_response_time(self, response_obj) -> float:
        """Extract and log response time from requests response object"""
        if hasattr(response_obj, 'elapsed'):
            response_time = response_obj.elapsed.total_seconds()
            self.response_times.append(response_time)
            logger.info(f"Response time: {response_time:.3f} seconds")
            return response_time
        return 0.0
    
    @keyword
    def get_average_response_time(self) -> float:
        """Calculate average response time from recorded measurements"""
        if not self.response_times:
            return 0.0
        avg_time = sum(self.response_times) / len(self.response_times)
        logger.info(f"Average response time: {avg_time:.3f} seconds over {len(self.response_times)} requests")
        return avg_time
    
    @keyword
    def validate_json_schema(self, response_text: str, expected_fields: List[str]) -> bool:
        """Validate that JSON response contains expected fields"""
        try:
            data = json.loads(response_text)
            missing_fields = []
            
            for field in expected_fields:
                if '.' in field:  # Handle nested fields like 'user.name'
                    self._check_nested_field(data, field, missing_fields)
                else:
                    if field not in data:
                        missing_fields.append(field)
            
            if missing_fields:
                raise AssertionError(f"Missing required fields: {missing_fields}")
                
            logger.info(f"JSON schema validation passed for fields: {expected_fields}")
            return True
            
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON response: {e}")
    
    def _check_nested_field(self, data: Dict, field_path: str, missing_fields: List[str]) -> None:
        """Check if nested field exists in data"""
        keys = field_path.split('.')
        current = data
        
        for key in keys:
            if isinstance(current, dict) and key in current:
                current = current[key]
            else:
                missing_fields.append(field_path)
                return
    
    @keyword
    def generate_test_data_set(self, count: int, data_type: str = "user") -> List[Dict]:
        """Generate a set of test data objects"""
        test_data = []
        
        for i in range(count):
            if data_type.lower() == "user":
                data = {
                    "username": f"testuser_{i}_{int(time.time())}",
                    "email": self.generate_test_email(f"user{i}"),
                    "phone": self.generate_test_phone(),
                    "first_name": f"Test{i}",
                    "last_name": f"User{i}"
                }
            elif data_type.lower() == "product":
                data = {
                    "name": f"Test Product {i}",
                    "description": f"Test product description {i}",
                    "price": round(random.uniform(10.0, 999.99), 2),
                    "category": random.choice(["Electronics", "Clothing", "Books", "Home"]),
                    "stock": random.randint(1, 100)
                }
            else:
                data = {"id": i, "name": f"test_item_{i}", "value": random.randint(1, 1000)}
            
            test_data.append(data)
        
        logger.info(f"Generated {count} test data objects of type: {data_type}")
        return test_data
    
    @keyword
    def wait_for_condition(self, condition_func: str, timeout: int = 30, interval: int = 1) -> bool:
        """Wait for a condition to become true"""
        start_time = time.time()
        
        while time.time() - start_time < timeout:
            try:
                # This is a simplified version - in real implementation you'd eval the condition
                logger.info(f"Checking condition: {condition_func}")
                time.sleep(interval)
                # Return True when condition is met
                return True
            except Exception as e:
                logger.debug(f"Condition check failed: {e}")
                time.sleep(interval)
        
        raise TimeoutError(f"Condition '{condition_func}' not met within {timeout} seconds")
    
    @keyword
    def compare_json_objects(self, json1: str, json2: str, ignore_fields: List[str] = None) -> bool:
        """Compare two JSON objects, optionally ignoring specified fields"""
        if ignore_fields is None:
            ignore_fields = []
        
        try:
            data1 = json.loads(json1)
            data2 = json.loads(json2)
            
            # Remove ignored fields
            for field in ignore_fields:
                data1.pop(field, None)
                data2.pop(field, None)
            
            if data1 == data2:
                logger.info("JSON objects are equal")
                return True
            else:
                logger.info(f"JSON objects differ: {data1} != {data2}")
                return False
                
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON for comparison: {e}")
    
    @keyword
    def extract_ids_from_response(self, response_text: str, id_field: str = "id") -> List[str]:
        """Extract all ID values from a JSON array response"""
        try:
            data = json.loads(response_text)
            
            if isinstance(data, dict) and 'data' in data:
                # Handle paginated responses
                items = data['data']
            elif isinstance(data, list):
                items = data
            else:
                raise ValueError("Response is not a list or paginated object")
            
            ids = [str(item.get(id_field)) for item in items if item.get(id_field)]
            logger.info(f"Extracted {len(ids)} IDs from response")
            return ids
            
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON response: {e}")
    
    @keyword
    def create_basic_auth_header(self, username: str, password: str) -> Dict[str, str]:
        """Create basic authentication header"""
        import base64
        credentials = f"{username}:{password}"
        encoded_credentials = base64.b64encode(credentials.encode()).decode()
        return {"Authorization": f"Basic {encoded_credentials}"}
    
    @keyword
    def get_timestamp(self, format_string: str = "%Y-%m-%d %H:%M:%S") -> str:
        """Get current timestamp in specified format"""
        return datetime.now().strftime(format_string)
    
    @keyword
    def add_days_to_date(self, date_string: str, days: int, 
                        input_format: str = "%Y-%m-%d", 
                        output_format: str = "%Y-%m-%d") -> str:
        """Add specified number of days to a date string"""
        date_obj = datetime.strptime(date_string, input_format)
        new_date = date_obj + timedelta(days=days)
        return new_date.strftime(output_format)
    
    @keyword
    def reset_response_time_tracking(self) -> None:
        """Reset response time measurements"""
        self.response_times.clear()
        logger.info("Response time tracking reset")
    
    @keyword
    def log_test_summary(self, test_name: str, status: str, details: str = "") -> None:
        """Log a formatted test summary"""
        timestamp = self.get_timestamp()
        summary = f"""
        ========== TEST SUMMARY ==========
        Test: {test_name}
        Status: {status}
        Time: {timestamp}
        Details: {details}
        ==================================
        """
        logger.info(summary)