# Blog API (Server)

## Description
A simple Blog API using Express + MongoDB with:
- Authentication (register/login with JWT + bcrypt)
- Blog posts CRUD (owner-only; admin can delete any post)
- Comments (add/view/delete; admin can delete any comment)

## Credentials (seed admin)
Run:
```bash
npm run seed
```
Default admin:
- email: admin@mail.com
- password: admin123

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

## Main Endpoints
Auth:
- POST /api/auth/register
- POST /api/auth/login

Posts:
- GET /api/posts
- GET /api/posts/:id
- POST /api/posts (Bearer token)
- PUT /api/posts/:id (Bearer token, owner/admin)
- DELETE /api/posts/:id (Bearer token, owner/admin)

Comments:
- POST /api/comments/post/:postId (Bearer token)
- DELETE /api/comments/:id (Bearer token, owner/admin)
