# GitHub Setup Guide - Secure Repository Push

This guide will help you safely upload your code to GitHub without exposing any credentials or sensitive information.

## ✅ Pre-Push Checklist

Before pushing to GitHub, ensure:

- [x] `.gitignore` file is created and includes `.env`
- [x] `.env.example` file exists (template for others)
- [x] No actual credentials are hardcoded in source code
- [x] All sensitive files are excluded

## 🚀 Step-by-Step Instructions

### 1. Initialize Git Repository (if not already done)

```bash
git init
```

### 2. Verify .gitignore is Working

Check that your `.env` file will be ignored:

```bash
# On Windows PowerShell
git check-ignore .env

# If it returns ".env", it's properly ignored ✓
```

### 3. Stage Files for Commit

```bash
# Add all files (respecting .gitignore)
git add .

# Verify what will be committed (should NOT include .env)
git status
```

**Important**: Check the output of `git status`. You should NOT see:
- `.env`
- `node_modules/`
- Any files with actual credentials

### 4. Create Initial Commit

```bash
git commit -m "Initial commit: TechNavi Grocery Store application"
```

### 5. Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right
3. Select "New repository"
4. Name it (e.g., `dirum-manna-grocery`)
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### 6. Add Remote and Push

```bash
# Add your GitHub repository as remote (replace with your actual URL)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Or if using SSH:
# git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## 🔒 Security Verification

After pushing, verify on GitHub that:

1. ✅ `.env` file is NOT visible in the repository
2. ✅ `.env.example` IS visible (this is safe - it's just a template)
3. ✅ No actual passwords, API keys, or secrets are in any committed files
4. ✅ `node_modules/` is not uploaded

## 📋 Files That Should Be Committed

✅ **Safe to commit:**
- All source code files (`.js`, `.jsx`, `.css`, etc.)
- Configuration files (`.json`, `.yml`, `.yaml`)
- Documentation (`.md` files)
- Docker files (`Dockerfile`, `docker-compose.yml`)
- `.gitignore`
- `.env.example` (template only, no real values)

❌ **Never commit:**
- `.env` (contains real credentials)
- `node_modules/` (dependencies)
- Build outputs (`build/`, `dist/`)
- IDE files (`.vscode/`, `.idea/`)
- Log files (`*.log`)

## 🛡️ Additional Security Measures

### If You Accidentally Committed .env

If you accidentally committed `.env` before reading this guide:

1. **Remove from Git history:**
   ```bash
   git rm --cached .env
   git commit -m "Remove .env from repository"
   git push
   ```

2. **If already pushed, you MUST:**
   - Change all passwords and API keys immediately
   - Consider the old credentials compromised
   - Use GitHub's secret scanning to check for exposed secrets
   - Regenerate all API keys (Stripe, JWT secret, etc.)

### Using GitHub Secrets (for CI/CD)

If you plan to use GitHub Actions or other CI/CD:

1. Go to your repository → Settings → Secrets and variables → Actions
2. Add secrets for:
   - `DB_PASSWORD`
   - `JWT_SECRET`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PUBLISHABLE_KEY`

## 📝 Environment Variables Reference

Your `.env.example` file shows what environment variables are needed. Users should:

1. Copy `.env.example` to `.env`
2. Fill in their actual values
3. Never commit the `.env` file

## ✅ Final Verification

Before making your repository public or sharing it:

```bash
# Search for any potential secrets in committed files
git grep -i "password\|secret\|api_key\|token" -- ':!.env.example' ':!README.md' ':!GITHUB_SETUP.md'
```

If this finds any actual credentials (not just variable names), remove them before pushing.

## 🎉 You're Ready!

Your code is now safely configured for GitHub. The `.gitignore` file will automatically prevent sensitive files from being committed.

---

**Remember**: Always review `git status` before committing to ensure no sensitive files are included!
