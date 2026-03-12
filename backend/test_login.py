import requests

def test_login():
    url = "http://127.0.0.1:8000/api/auth/login"
    
    # Try with a known email, we don't know the password but we can try registering a test user first.
    print("Registering a test user...")
    reg_url = "http://127.0.0.1:8000/api/auth/register"
    reg_data = {
        "email": "test_login2@example.com",
        "password": "password123",
        "name": "Test User"
    }
    try:
        r = requests.post(reg_url, json=reg_data)
        print("Register response:", r.status_code, r.text)
    except Exception as e:
        print("Register error:", e)
        
    print("\nAttempting login...")
    login_data = {
        "email": "test_login2@example.com",
        "password": "password123"
    }
    
    try:
        r = requests.post(url, json=login_data)
        print("Login response:", r.status_code, r.text)
    except Exception as e:
        print("Login error:", e)

if __name__ == "__main__":
    test_login()
