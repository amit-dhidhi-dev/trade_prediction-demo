#!/bin/bash
# TradeIQ AWS Deployment Script

echo "Starting TradeIQ AI Prediction SaaS deployment to AWS EC2..."

# 1. Update system packages
sudo apt update -y && sudo apt upgrade -y

# 2. Install Docker and Docker Compose
sudo apt install -y docker.io docker-compose
sudo systemctl enable docker
sudo systemctl start docker

# 3. Clone Repository (Mock logic)
# git clone https://github.com/your-repo/tradeiq.git
# cd tradeiq

# 4. Set Environment Variables
echo "Setting up environment variables in .env..."
# cp .env.example .env

# 5. Spin up infrastructure
echo "Starting PostgreSQL, Redis, and FastAPI Backend via Docker Compose..."
sudo docker-compose up -d --build

# 6. Apply database migrations
echo "Applying database migrations..."
sudo docker-compose exec backend alembic upgrade head

# 7. Start Next.js Frontend (PM2 approach for EC2 or via Vercel)
# cd frontend
# npm run build
# pm2 start npm --name "frontend" -- start

echo "Deployment completed successfully! Check http://[EC2_PUBLIC_IP] for dashboard."
