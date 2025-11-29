import urllib.request
import json
import sys

def test_login():
    url = "http://localhost:8000/api/users/token/"
    headers = {
        "Content-Type": "application/json",
        "X-Tenant-Domain": "demo.localhost",
        "Origin": "http://localhost:3000"
    }
    data = {
        "email": "admin@ssaio.com",
        "password": "password123"
    }
    
    print(f"Testing login at {url}...")
    try:
        req = urllib.request.Request(
            url, 
            data=json.dumps(data).encode('utf-8'), 
            headers=headers, 
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            print(f"Status Code: {response.status}")
            print(f"Response Headers: {response.headers}")
            if response.status == 200:
                print("Login SUCCESS")
                body = response.read().decode('utf-8')
                print(body)
            else:
                print("Login FAILED")
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        print(e.read().decode('utf-8'))
    except Exception as e:
        print(f"EXCEPTION: {e}")

if __name__ == "__main__":
    test_login()
