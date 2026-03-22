# Python Worker (Development Layer)

This worker is called by Laravel queued jobs to parse CSV archives and run analytics.

## Setup

1. Create and activate a virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Ensure Laravel environment has DB connection values and Python settings in `app/web/.env`:

```env
PYTHON_BIN=python
# PYTHON_WORKER_SCRIPT=../python/main.py
```

## Queue Integration

- Laravel dispatches `ProcessCsvArchiveJob` after a valid CSV upload in Migrate.
- The job calls:

```bash
python app/python/main.py parse-csv --archive-id <id> --storage-root <app/web/storage/app>
```

- Worker operations:
  - Validates CSV headers
  - Inserts normalized rows into `account_records`
  - Creates `risky_signin_events` from anomaly detection
  - Writes analytics summary to `storage/app/analytics/archive_<id>_summary.json`
  - Updates `csv_archives.validation_notes` and status

## Development Run

Use existing Laravel dev script (`composer dev`) so queue listener is active.

To manually run worker for a specific archive:

```bash
python main.py parse-csv --archive-id 1 --storage-root ../web/storage/app
```
