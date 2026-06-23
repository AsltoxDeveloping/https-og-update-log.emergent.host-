#!/usr/bin/env python3
"""
Backend API Test Suite for Pet Simulator X: OG Blog
Tests all endpoints with proper authentication and error handling
"""

import requests
import json
import sys
from typing import Optional

# Read backend URL from frontend/.env
BACKEND_URL = "https://og-update-log.preview.emergentagent.com/api"
ADMIN_USERNAME = "SmileGameStudios"
ADMIN_PASSWORD = "x$Pls3rc!"

# Test results tracking
test_results = []
token = None


def log_test(test_name: str, passed: bool, details: str = ""):
    """Log test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    result = f"{status} - {test_name}"
    if details:
        result += f"\n    Details: {details}"
    print(result)
    test_results.append({"name": test_name, "passed": passed, "details": details})


def test_admin_login_success():
    """Test 1: POST /api/admin/login with correct credentials"""
    global token
    try:
        response = requests.post(
            f"{BACKEND_URL}/admin/login",
            json={"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if "token" in data and "username" in data:
                token = data["token"]
                log_test("Admin login with correct credentials", True, f"Token received, username: {data['username']}")
            else:
                log_test("Admin login with correct credentials", False, "Response missing token or username")
        else:
            log_test("Admin login with correct credentials", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("Admin login with correct credentials", False, f"Exception: {str(e)}")


def test_admin_login_failure():
    """Test 2: POST /api/admin/login with wrong credentials"""
    try:
        response = requests.post(
            f"{BACKEND_URL}/admin/login",
            json={"username": "wronguser", "password": "wrongpass"},
            timeout=10
        )
        
        if response.status_code == 401:
            log_test("Admin login with wrong credentials (expect 401)", True, "Correctly rejected")
        else:
            log_test("Admin login with wrong credentials (expect 401)", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        log_test("Admin login with wrong credentials (expect 401)", False, f"Exception: {str(e)}")


def test_admin_verify_with_token():
    """Test 3: GET /api/admin/verify with valid Bearer token"""
    if not token:
        log_test("Admin verify with token", False, "No token available (login test failed)")
        return
    
    try:
        response = requests.get(
            f"{BACKEND_URL}/admin/verify",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("valid") is True:
                log_test("Admin verify with valid token", True, f"Token verified, username: {data.get('username')}")
            else:
                log_test("Admin verify with valid token", False, f"Response: {data}")
        else:
            log_test("Admin verify with valid token", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("Admin verify with valid token", False, f"Exception: {str(e)}")


def test_admin_verify_without_token():
    """Test 4: GET /api/admin/verify without token (expect 401/403)"""
    try:
        response = requests.get(
            f"{BACKEND_URL}/admin/verify",
            timeout=10
        )
        
        if response.status_code in [401, 403]:
            log_test("Admin verify without token (expect 401/403)", True, f"Correctly rejected with {response.status_code}")
        else:
            log_test("Admin verify without token (expect 401/403)", False, f"Expected 401/403, got {response.status_code}")
    except Exception as e:
        log_test("Admin verify without token (expect 401/403)", False, f"Exception: {str(e)}")


def test_get_blogs_list():
    """Test 5: GET /api/blogs (public) - expect list with seeded blog"""
    try:
        response = requests.get(f"{BACKEND_URL}/blogs", timeout=10)
        
        if response.status_code == 200:
            blogs = response.json()
            if isinstance(blogs, list) and len(blogs) >= 1:
                # Check for Hellish Update blog
                hellish = next((b for b in blogs if b.get("slug") == "pet-simulator-x-og-hellish-update"), None)
                if hellish:
                    log_test("GET /api/blogs (public)", True, f"Found {len(blogs)} blog(s), including seeded 'Hellish Update'")
                else:
                    log_test("GET /api/blogs (public)", False, f"Found {len(blogs)} blog(s) but missing seeded 'Hellish Update'")
            else:
                log_test("GET /api/blogs (public)", False, f"Expected list with at least 1 blog, got: {blogs}")
        else:
            log_test("GET /api/blogs (public)", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("GET /api/blogs (public)", False, f"Exception: {str(e)}")


def test_get_blog_by_slug():
    """Test 6: GET /api/blogs/pet-simulator-x-og-hellish-update"""
    try:
        response = requests.get(f"{BACKEND_URL}/blogs/pet-simulator-x-og-hellish-update", timeout=10)
        
        if response.status_code == 200:
            blog = response.json()
            if blog.get("title") == "Hellish Update" and blog.get("slug") == "pet-simulator-x-og-hellish-update":
                log_test("GET /api/blogs/{slug} for seeded blog", True, f"Retrieved blog: {blog['title']}")
            else:
                log_test("GET /api/blogs/{slug} for seeded blog", False, f"Blog data mismatch: {blog}")
        else:
            log_test("GET /api/blogs/{slug} for seeded blog", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("GET /api/blogs/{slug} for seeded blog", False, f"Exception: {str(e)}")


def test_create_blog():
    """Test 7: POST /api/blogs (admin auth) - create new blog"""
    global created_blog_id
    if not token:
        log_test("POST /api/blogs (create)", False, "No token available")
        return
    
    try:
        new_blog = {
            "title": "Test Blog Post - Automated Test",
            "content_html": "<h2>Test Content</h2><p>This is a test blog post created by automated testing.</p>",
            "subtitle": "Testing the blog creation API",
            "date": "January 15, 2025"
        }
        
        response = requests.post(
            f"{BACKEND_URL}/blogs",
            json=new_blog,
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code == 200:
            blog = response.json()
            if "id" in blog and blog.get("title") == new_blog["title"]:
                created_blog_id = blog["id"]
                log_test("POST /api/blogs (create with auth)", True, f"Created blog with id: {created_blog_id}")
            else:
                log_test("POST /api/blogs (create with auth)", False, f"Response missing id or title mismatch: {blog}")
        else:
            log_test("POST /api/blogs (create with auth)", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("POST /api/blogs (create with auth)", False, f"Exception: {str(e)}")


def test_update_blog():
    """Test 8: PUT /api/blogs/{id} (admin auth) - update blog"""
    if not token:
        log_test("PUT /api/blogs/{id} (update)", False, "No token available")
        return
    
    if not created_blog_id:
        log_test("PUT /api/blogs/{id} (update)", False, "No blog created to update")
        return
    
    try:
        update_data = {
            "title": "Test Blog Post - UPDATED",
            "subtitle": "This title was updated by automated test"
        }
        
        response = requests.put(
            f"{BACKEND_URL}/blogs/{created_blog_id}",
            json=update_data,
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code == 200:
            blog = response.json()
            if blog.get("title") == update_data["title"]:
                log_test("PUT /api/blogs/{id} (update with auth)", True, f"Updated blog title to: {blog['title']}")
            else:
                log_test("PUT /api/blogs/{id} (update with auth)", False, f"Title not updated correctly: {blog.get('title')}")
        else:
            log_test("PUT /api/blogs/{id} (update with auth)", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("PUT /api/blogs/{id} (update with auth)", False, f"Exception: {str(e)}")


def test_delete_blog():
    """Test 9: DELETE /api/blogs/{id} (admin auth) - delete blog"""
    if not token:
        log_test("DELETE /api/blogs/{id}", False, "No token available")
        return
    
    if not created_blog_id:
        log_test("DELETE /api/blogs/{id}", False, "No blog created to delete")
        return
    
    try:
        response = requests.delete(
            f"{BACKEND_URL}/blogs/{created_blog_id}",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("ok") is True:
                log_test("DELETE /api/blogs/{id} (with auth)", True, f"Successfully deleted blog {created_blog_id}")
            else:
                log_test("DELETE /api/blogs/{id} (with auth)", False, f"Unexpected response: {data}")
        else:
            log_test("DELETE /api/blogs/{id} (with auth)", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("DELETE /api/blogs/{id} (with auth)", False, f"Exception: {str(e)}")


def test_preview_import():
    """Test 10: POST /api/admin/preview-import with biggames.io URL"""
    if not token:
        log_test("POST /api/admin/preview-import", False, "No token available")
        return
    
    try:
        import_data = {
            "url": "https://www.biggames.io/post/pet-simulator-x-hellish-update"
        }
        
        response = requests.post(
            f"{BACKEND_URL}/admin/preview-import",
            json=import_data,
            headers={"Authorization": f"Bearer {token}"},
            timeout=30  # Longer timeout for scraping
        )
        
        if response.status_code == 200:
            data = response.json()
            required_fields = ["title", "date", "content_html", "cover_image"]
            missing_fields = [f for f in required_fields if f not in data or not data[f]]
            
            if not missing_fields:
                log_test("POST /api/admin/preview-import", True, 
                        f"Scraped data: title='{data['title'][:50]}...', date={data['date']}, has content and cover")
            else:
                log_test("POST /api/admin/preview-import", False, 
                        f"Missing or empty fields: {missing_fields}. Data: {json.dumps(data, indent=2)[:200]}")
        else:
            log_test("POST /api/admin/preview-import", False, f"Status {response.status_code}: {response.text}")
    except Exception as e:
        log_test("POST /api/admin/preview-import", False, f"Exception: {str(e)}")


def test_protected_endpoints_without_auth():
    """Test 11: Verify protected endpoints reject requests without token"""
    endpoints = [
        ("POST", "/blogs", {"title": "Test", "content_html": "<p>Test</p>"}),
        ("PUT", "/blogs/fake-id", {"title": "Test"}),
        ("DELETE", "/blogs/fake-id", None),
        ("POST", "/admin/import", {"url": "https://example.com"}),
        ("POST", "/admin/preview-import", {"url": "https://example.com"})
    ]
    
    all_passed = True
    details = []
    
    for method, path, data in endpoints:
        try:
            if method == "POST":
                response = requests.post(f"{BACKEND_URL}{path}", json=data, timeout=10)
            elif method == "PUT":
                response = requests.put(f"{BACKEND_URL}{path}", json=data, timeout=10)
            elif method == "DELETE":
                response = requests.delete(f"{BACKEND_URL}{path}", timeout=10)
            
            if response.status_code in [401, 403]:
                details.append(f"{method} {path}: ✓ rejected ({response.status_code})")
            else:
                details.append(f"{method} {path}: ✗ got {response.status_code} (expected 401/403)")
                all_passed = False
        except Exception as e:
            details.append(f"{method} {path}: ✗ exception: {str(e)}")
            all_passed = False
    
    log_test("Protected endpoints reject requests without auth", all_passed, "\n    " + "\n    ".join(details))


# Global variable to track created blog ID
created_blog_id = None


def main():
    """Run all tests"""
    print("=" * 80)
    print("Pet Simulator X: OG Blog - Backend API Test Suite")
    print("=" * 80)
    print(f"Backend URL: {BACKEND_URL}")
    print(f"Admin User: {ADMIN_USERNAME}")
    print("=" * 80)
    print()
    
    # Run tests in order
    test_admin_login_success()
    test_admin_login_failure()
    test_admin_verify_with_token()
    test_admin_verify_without_token()
    test_get_blogs_list()
    test_get_blog_by_slug()
    test_create_blog()
    test_update_blog()
    test_delete_blog()
    test_preview_import()
    test_protected_endpoints_without_auth()
    
    # Summary
    print()
    print("=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    passed = sum(1 for r in test_results if r["passed"])
    failed = sum(1 for r in test_results if not r["passed"])
    total = len(test_results)
    
    print(f"Total: {total} | Passed: {passed} | Failed: {failed}")
    
    if failed > 0:
        print("\nFailed Tests:")
        for r in test_results:
            if not r["passed"]:
                print(f"  ❌ {r['name']}")
                if r["details"]:
                    print(f"     {r['details']}")
    
    print("=" * 80)
    
    # Exit with appropriate code
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
