import requests

headers = {
    "Authorization": "Bearer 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",
    "Content-Type": "application/json"
}

data = {
    "inputs": "a simple line drawing of a tree"
}

MODEL_URL = "https://api-inference.huggingface.co/models/openskyml/dreamshaper"

response = requests.post(MODEL_URL, headers=headers, json=data)

print("Status code:", response.status_code)
print("Content-Type:", response.headers.get("content-type"))
print("Text (first 300 chars):", response.text[:300])
