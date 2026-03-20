# PCCNET Analytics – Feature List

## Sidebar Features

### 📊 Dashboard
**Stats to show:**
- Total accounts
- A1 vs A3 split (student + faculty, as counts and %)
- Accounts missing required fields (just a count + badge)
- Duplicate account count (just a count)
- License upgrade candidates (students still on A1 that should be A3)
- Top departments by user count (bar or donut)
- Risky users count (from last uploaded Entra CSV)

*Intentionally shallow — just numbers and quick visual. No tables, no drilldowns.*

---

### 📋 User Table
Full paginated table of all accounts.
- Columns: Display Name, UPN, First, Last, Title, Department, License(s)
- Search by name or UPN
- Filter by Department, License type, Title
- Per-row: flag indicators (missing fields, duplicate, license mismatch)
- No editing — read-only overview

---

### 🧹 Data Cleaning
- Inconsistent department name detection (e.g. "JHS" vs "Junior High School")
- Department alias/normalization mapping UI
- Missing field flagging (blank name, no department, no title)
- Malformed UPN detection (inconsistent naming conventions)
- Blank or junk display name detection
- Multi-license string parser (split the `+`-concatenated licenses into readable tags)

---

### 🪪 Licenses
- Full user list filtered by license type
- Toggle between A1 / A3 / Faculty / Student views
- Flag students on A1 that qualify for A3 upgrade (school year rule)
- Surface add-on licenses (Power Automate, Fabric, Power Apps)

---

### 🔍 Account Check
- Search by name, UPN, or email
- Duplicate detection (same name or similar UPN patterns)
- Blocked account flagging (from Entra data)
- Account existence status

---

### ⚠️ Risky Users
- Upload + persist Entra ID risky sign-ins CSV
- Cross-reference with main user list
- Risk flag per account with sign-in details
- Default 7-day filter, adjustable date range

---

### 🔑 Resets
- Log password reset requests by UPN
- Status tracking: Pending / Done
- Manual entry, API-driven later

---

### ➕ New Accounts
- Log newly created accounts
- Fields: UPN, Department, License assigned, Date created
- Manual entry, API-driven later

---

### 📤 Imports
- Upload main user CSV (validated against expected schema before accepting)
- Upload Entra ID risky sign-ins CSV (persistent, stored in DB)
- Schema validation feedback (missing columns, wrong format, etc.)
- Upload history (filename, uploaded at, row count, status)
- Post-upload actions: trigger auto-clean and normalize as a pipeline step
  - Normalize department names (alias mapping)
  - Split multi-license strings into tags
  - Flag malformed UPNs, missing fields, blank display names

---