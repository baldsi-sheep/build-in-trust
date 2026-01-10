#!/bin/bash

# Build-in-Trust - Automated Setup Script
# This script sets up your local development environment

set -e

echo "🏗️  Build-in-Trust Setup Script"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    echo "   Visit: https://git-scm.com"
    exit 1
fi

echo "✅ Git $(git --version | cut -d' ' -f3) detected"
echo ""

# Create project
echo "📦 Creating Next.js project..."
npx create-next-app@latest build-in-trust --typescript --tailwind --app --no-src-dir --import-alias "@/*"

cd build-in-trust

echo ""
echo "📚 Installing additional dependencies..."
npm install @vercel/postgres @anthropic-ai/sdk bcryptjs lucide-react
npm install -D @types/bcryptjs

echo ""
echo "📁 Creating folder structure..."

# Create API directories
mkdir -p api/auth/login
mkdir -p api/projects
mkdir -p api/ai/sentiment
mkdir -p api/ai/simplify-contract

# Create lib and sql directories
mkdir -p lib
mkdir -p sql

echo ""
echo "✅ Folder structure created"
echo ""
echo "================================"
echo "🎯 Next Steps:"
echo "================================"
echo ""
echo "1. Copy code files from artifacts:"
echo "   - Copy api-auth-login to api/auth/login/route.ts"
echo "   - Copy api-projects to api/projects/route.ts"
echo "   - Copy api-ai-sentiment to api/ai/sentiment/route.ts"
echo "   - Copy api-ai-contract to api/ai/simplify-contract/route.ts"
echo "   - Copy db-connection to lib/db.ts"
echo "   - Copy database-schema to sql/schema.sql"
echo "   - Copy nextjs-package-json content to package.json"
echo "   - Copy vercel-json-config to vercel.json"
echo "   - Update app/page.tsx with the React application"
echo ""
echo "2. Create .env.local file:"
echo "   cp .env.example .env.local"
echo "   # Then add your database and API keys"
echo ""
echo "3. Initialize Git repository:"
echo "   git init"
echo "   git add ."
echo "   git commit -m 'Initial commit'"
echo ""
echo "4. Push to GitHub:"
echo "   # Create repo on GitHub first, then:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/build-in-trust.git"
echo "   git push -u origin main"
echo ""
echo "5. Deploy to Vercel:"
echo "   - Visit https://vercel.com/new"
echo "   - Import your GitHub repository"
echo "   - Vercel will auto-detect settings"
echo "   - Click Deploy"
echo ""
echo "6. Set up Vercel Postgres:"
echo "   - In Vercel dashboard → Storage → Create Database"
echo "   - Choose Postgres"
echo "   - Run sql/schema.sql in the Query tab"
echo ""
echo "7. Add environment variables in Vercel:"
echo "   - ANTHROPIC_API_KEY (from console.anthropic.com)"
echo ""
echo "================================"
echo "📖 Full documentation: README.md"
echo "================================"
echo ""
echo "✨ Setup preparation complete!"
echo "   Project created in: $(pwd)"
echo ""
