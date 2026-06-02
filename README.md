# Etherean Mission Dynamic Club — Youth Database System

A complete youth management system for tracking members, attendance, dues, and birthdays.

## Features

- **Members Database** — Full profiles for Upper Youth (18–35), Lower Youth (13–17), and Youth Executives
- **Attendance Tracking** — Record attendance for any program/service with per-group breakdown
- **Dues Management** — Track payments across variable tiers and categories
- **Birthday Reminders** — One-tap WhatsApp birthday wishes
- **Export** — CSV exports for Google Sheets + full JSON backup/restore

## How to Deploy on GitHub Pages (Free Hosting)

### Step 1 — Create a GitHub account
Go to [github.com](https://github.com) and sign up for a free account.

### Step 2 — Create a new repository
1. Click the **+** icon → **New repository**
2. Name it: `emdc-youth` (or any name you like)
3. Set it to **Public**
4. Click **Create repository**

### Step 3 — Upload the files
1. On your new repository page, click **uploading an existing file**
2. Drag and drop these 3 files:
   - `index.html`
   - `style.css`
   - `app.js`
3. Click **Commit changes**

### Step 4 — Enable GitHub Pages
1. Go to your repository **Settings**
2. Scroll to **Pages** (in the left sidebar)
3. Under **Source**, select **Deploy from a branch**
4. Choose **main** branch, **/ (root)** folder
5. Click **Save**

### Step 5 — Access your app
After ~1 minute, your app will be live at:
```
https://YOUR-USERNAME.github.io/emdc-youth/
```

Share this link with your team and bookmark it on your phone!

## Data Storage

Data is saved in the browser's localStorage on each device. To share data between devices or team members:
1. Go to **Export Data → Full Backup (JSON)**
2. Download the backup file
3. On the other device, go to **Export Data → Restore from Backup**
4. Upload the JSON file

## Youth Groups

| Group | Age Range | Badge Color |
|-------|-----------|-------------|
| Lower Youth | 13–17 | Green |
| Upper Youth | 18–35 | Blue |
| Youth Executives | Any (assigned) | Gold |

When adding a member, the system automatically suggests the correct group based on date of birth.

## Dues Tiers

- Tier 1 — GH₵10/month
- Tier 2 — GH₵20/month
- Tier 3 — GH₵50/month
- Exempt

## Support

Built for Etherean Mission Dynamic Club.
