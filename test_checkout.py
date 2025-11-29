import urllib.request
import json

def test_checkout():
    url = "http://localhost:8000/api/sales/sales/"
    headers = {
        "X-Tenant-Domain": "demo.localhost",
        "Content-Type": "application/json"
    }
    
    # Payload matching frontend
    payload = {
        "customer_data": {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "123456789"
        },
        "branch_id": 1,
        "payment_method": "TRANSFER",
        "notes": "Test order",
        "lines": [
            {
                "product_id": 1, # Assuming iPhone exists with ID 1
                "quantity": 1,
                "unit_price": 900000,
                "total": 900000
            }
        ]
    }
    
    req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers, method='POST')
    
    try:
        print(f"Sending POST to {url}...")
        with urllib.request.urlopen(req) as response:
            print(f"Status Code: {response.getcode()}")
            print(f"Response: {response.read().decode('utf-8')}")
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        print(f"Error Body: {e.read().decode('utf-8')}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_checkout()
