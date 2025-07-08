# 🚀 Express.js REST API

A modular and scalable REST API built with Express.js. Supports environment-based configs, route separation, and integration with PostgreSQL.

---

## 📁 Project Structure

```bash

project-root/
└── src
    └── api/ # Vercel serverless entry point (for Vercel deployment)
        ├── routes/ # Route modules
        ├── controllers/ # Controller logic
        ├── models/ # Sequelize or Mongoose models
        ├── validation/ # Validation with joi 
        ├── middlewares/ # Custom middleware (auth, logging, etc.)
        ├── .env # Environment variables
        ├── index.js # Main Express app
        └── readme.md

```
---

## ⚙️ Installation

```bash
git clone https://github.com/dattd3/express-pg.git
cd express-pg
npm install
yarn dev

```

## install vercel

```
npm install -g vercel
vercel --version
vercel
```


```bash
cd api

# robotframework_node_api/api

export NODE_TLS_REJECT_UNAUTHORIZED=0
vercel
```

## Run serverless

```bash
npm install -g serverless
serverless --version

serverless offline start --httpPort 8081

```