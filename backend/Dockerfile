FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install gunicorn

COPY . /app/

# Expose port
EXPOSE 8000

# Command to run (migrations will be handled in docker-compose or start script)
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "habit_tracker.wsgi:application"]
