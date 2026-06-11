# ⚡ TaskFlow — Task Manager

Full-stack task management app. **Only 6 files total.**

## Project Structure
```
taskflow/
├── backend/
│   ├── server.js       ← Express API + Models + Routes (all in one)
│   ├── .env            ← MongoDB URI + JWT secret
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js      ← Entire React app (auth, pages, components)
│   │   └── index.js
│   └── package.json
└── package.json        ← Run both servers together
```

## Setup & Run

```bash
# 1. Install all packages
npm run install-all

# 2. Start MongoDB (new terminal)
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"

# 3. Run the app
npm run dev
```

Open **http://localhost:3000**
