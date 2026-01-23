import sys
import os

# 确保 src 目录在 python 的搜索路径中
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from src.api.app import app

if __name__ == '__main__':
    print("🚀 Starting Aegis Agent System...")
    print("📂 Config loaded from: /config")

    # 获取端口，默认 5000
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)