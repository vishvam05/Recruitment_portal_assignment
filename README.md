# TalentFlow – Recruitment and Applicant Tracking Portal

React + Vite application for the ITTechGenie case study.

## Features
- Candidate registration and unique reference IDs
- Duplicate email prevention
- Candidate directory, search and role/status filters
- Five recruitment statuses and live stage counts
- Edit/delete candidate records
- CSV export
- Browser localStorage persistence
- Working sidebar navigation for Dashboard, Candidates, Interviews, Hired and Settings
- Responsive layout and synthetic demonstration records

## Run locally
Requires Node.js 18+.
```bash
npm install
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173.

## Production build
```bash
npm run build
npm run preview
```

## Storage limitation
The assignment requires browser localStorage and excludes databases. Records are saved only in the browser profile where they were entered. Initial records are synthetic demo data.
