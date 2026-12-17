#!/bin/sh
set -e

echo "⏳ Ожидание готовности PostgreSQL (${POSTGRES_HOST:-db}:${POSTGRES_PORT:-5432})..."

python << END
import sys
import time
import socket
import os

host = os.environ.get('POSTGRES_HOST', 'db')
port = int(os.environ.get('POSTGRES_PORT', '5432'))

for attempt in range(60):
    try:
        with socket.create_connection((host, port), timeout=2):
            print(f"✅ База данных PostgreSQL ({host}:{port}) доступна и готова к работе!")
            sys.exit(0)
    except OSError:
        time.sleep(1)

print(f"❌ Не удалось подключиться к PostgreSQL ({host}:{port}) в течение 60 секунд.")
sys.exit(1)
END

echo "📦 Применение миграций базы данных Django..."
python manage.py migrate --noinput

echo "🎨 Сборка статических файлов (collectstatic)..."
python manage.py collectstatic --noinput

echo "🚀 Запуск приложения: $@"
exec "$@"
