# Senzeleni — Halo Democracy Land E-Voting Prototype

Senzeleni is a prototype e-voting application with a React voter portal, an Express API, a SQLite database, and an analyst dashboard for viewing overall and province-level results.

# Delievarable

Proposal (Presentation)- https://docs.google.com/presentation/d/1qlgJcgQMAMbzON2anWPnENqYdpq2VgXe/edit?usp=sharing&ouid=109126131638599392029&rtpof=true&sd=true 

## Technology

- **Frontend:** React and Vite
- **Backend:** Node.js and Express
- **Database:** SQLite via `better-sqlite3`
- **Analyst authentication:** Password hashing and JWT

# Software Requirements Document
https://docs.google.com/document/d/1lsRO5klbicObIcFovVLixNqnFBlrRT7z/edit?usp=sharing&ouid=109126131638599392029&rtpof=true&sd=true 

# Architectural Diagram
https://drive.google.com/file/d/1Ls5D4FWXx5_bZO66z9T_jU58c9mRO_yK/view?usp=sharing 

## Requirements

- Node.js 22 or later (the frontend requires Node.js 20.19+ or 22.12+, and the SQLite dependency requires Node.js 22+)
- npm

Check your installed versions:

```powershell
node --version
npm --version
```

## Run locally on Windows

Open **two PowerShell terminals** in the project folder. The frontend and backend run as separate processes.

### 1. Install dependencies

In the first terminal:

```powershell
Set-Location .\client
npm install
```

In the second terminal:

```powershell
Set-Location .\server
npm install
```

### 2. Start the API

In the server terminal, from the `server` folder:

```powershell
node index.js
```

The API listens at `http://localhost:3001`. You can check it at `http://localhost:3001/api/health`.

### 3. Start the React app

In the client terminal, from the `client` folder:

```powershell
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`. Keep both terminals running while using the app.

## Optional: load voters and create an analyst account

The API creates the SQLite tables automatically in the `server` folder when it starts. To load the sample voter list, stop the API if it is running, then run this from the `server` folder:

```powershell
node seed.js
```

Create an analyst account by supplying an 8-digit analyst ID and a password:

```powershell
node create-analyst.js 12345678 "choose-a-password"
```

Use that ID and password on the Analyst login page. Choose your own password; the example above is not a default account. After seeding and creating the account, start the API again with `node index.js`.

## GitHub Pages and deployment

GitHub Pages can host static frontend files, but it **cannot run this Express API or its SQLite database**. The local app expects the API at `http://localhost:3001`, so a deployed frontend on GitHub Pages will not be able to reach a backend running on your computer. To publish a working full-stack application, deploy the API and database to a suitable server and configure the frontend to use that deployed API URL. The current demo also contains hard-coded development secrets and is not suitable for a public or real election deployment.

## Project layout

- `client/` — React application and Vite configuration
- `server/` — Express API, SQLite setup, authentication, and voter seed script
- `server/data/voters.csv` — sample voter data used by the seed script

## Team

- Olive Mbuaya Dibula, Team Halo
