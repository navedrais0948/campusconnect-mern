# Contributing to CampusConnect

Thank you for contributing to CampusConnect!

## Local Setup
- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8).
- Run `npm run install:all` from the repository root.
- Copy `backend/.env.example` → `backend/.env` and `frontend/.env.example` → `frontend/.env`.
- **Never** commit `.env` files, real connection strings, passwords, or JWT secrets.

## Workflow & Conventions
- Use focused feature branches and clear [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).
- Keep changes minimal and scoped to one logical improvement per commit.
- Never modify production MongoDB data during automated tests.

## Pre-PR Checklist
- [ ] Backend unit tests pass (`npm run test:unit --prefix backend`).
- [ ] Frontend tests pass (`npm run test --prefix frontend`).
- [ ] Frontend production build succeeds (`npm run build`).
- [ ] `git diff --check` reports no whitespace or conflict issues.
- [ ] `git status` confirms no `.env` or secret files are staged.
