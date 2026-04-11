# Deployment & Operations Guide

---

## Local development

Start the local dev server:

```
npm run dev
```

The site runs at `http://localhost:3000`. The server hot-reloads on file changes — no restart needed during development.

---

## Deploying changes to the server

Every deployment follows the same steps in order.

### Step 1 — Commit your changes locally

```
git add .
```

```
git commit -m "describe what you changed"
```

```
git push
```

### Step 2 — SSH into the server

Open PowerShell and run:

```
ssh black42.eu_g6vp3ny5pz@213.165.79.155
```

Enter the password when prompted (the SSH/FTP password from Plesk Web Hosting Access).

### Step 3 — Navigate to the app directory

```
cd /var/www/vhosts/black42.eu/httpdocs
```

### Step 4 — Pull the latest code

```
git pull
```

### Step 5 — Build the app

```
npm run build
```

Wait for this to complete. It will print a route summary when done.

### Step 6 — Restart the app

In the **Plesk control panel**:
- Go to your domain `black42.eu`
- Open the **Node.js** section
- Click **Restart App**

The site is now live with your changes.

---

## Special cases

### If you added or removed a package (package.json changed)

After `git pull`, run this before building:

In the **Plesk Node.js panel**, click **npm install**.

Then continue with `npm run build` and **Restart App** as normal.

### If you changed environment variables

- Open **Plesk File Manager**
- Navigate to `/var/www/vhosts/black42.eu/httpdocs`
- Edit `.env.local` with your new values
- In the **Plesk Node.js panel**, click **Restart App**

No rebuild needed for env variable changes.

### If you changed the database schema (prisma/schema.prisma)

After `git pull`, run this before building (requires SSH):

```
DATABASE_URL="file:/var/www/vhosts/black42.eu/httpdocs/prisma/prod.db" npx prisma db push
```

Then continue with `npm run build` and **Restart App**.

### If you updated the AI knowledge base (markdown files only)

No extra steps needed. The vector store rebuilds automatically on the next server restart. Just deploy normally and click **Restart App**.

### If you changed the AI model or Claude parameters

Deploy normally. No extra steps — the model is called live on each request.

---

## Creating a new admin or staff account

SSH into the server, navigate to the app directory, then run:

```
cd /var/www/vhosts/black42.eu/httpdocs
```

```
DATABASE_URL="file:/var/www/vhosts/black42.eu/httpdocs/prisma/prod.db" ADMIN_EMAIL="email@example.com" ADMIN_PASSWORD="yourpassword" npx ts-node prisma/seed-staff.ts
```

Replace the email and password with the new account's credentials. The script skips any email that already exists.

Additional accounts can also be created through the admin dashboard at `/dashboard/staff` once you are logged in.

---

## Activating email

When SMTP credentials are ready:

- Open `.env.local` in Plesk File Manager
- Set `EMAIL_ENABLED="true"`
- Fill in `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`
- Click **Restart App** in the Plesk Node.js panel

---

## Activating Google Analytics

- Get your GA measurement ID (format: `G-XXXXXXXXXX`)
- Open `.env.local` in Plesk File Manager
- Set `NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"`
- Run `npm run build` (this is a public env variable, it gets baked into the build)
- Click **Restart App**
