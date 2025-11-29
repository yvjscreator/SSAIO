import urllib.request
import json

def test_api():
    url = "http://localhost:8000/api/products/products/"
    headers = {
        "X-Tenant-Domain": "demo.localhost",
        "Content-Type": "application/json"
    }
    
    req = urllib.request.Request(url, headers=headers)
    
    try:
        print(f"Requesting {url} with headers {headers}...")
        with urllib.request.urlopen(req) as response:
            print(f"Status Code: {response.getcode()}")
            data = response.read().decode('utf-8')
            print(f"Response: {data}")
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        print(e.read().decode('utf-8'))
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
