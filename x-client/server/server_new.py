"""
X (Twitter) API Server using direct HTTP calls to X GraphQL endpoints
Runs on port 8005 to avoid zombie process conflicts
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from server import app

if __name__ == '__main__':
    print("X API Server running on http://localhost:8005")
    print(f"Auth configured: {'Yes' if os.environ.get('X_AUTH_TOKEN') else 'No'}")
    app.run(host='127.0.0.1', port=8005, debug=False)
