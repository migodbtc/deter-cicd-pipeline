import argparse
import json
import os
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import pymysql

try:
	from sklearn.ensemble import IsolationForest
except Exception:  # pragma: no cover - optional fallback when sklearn is unavailable
	IsolationForest = None


EXPECTED_HEADERS = [
	'Display name',
	'User principal name',
	'First name',
	'Last name',
	'Title',
	'Department',
	'Licenses',
	'Password',
]


def normalize_header_name(value: str) -> str:
	clean = str(value).replace('\ufeff', '').strip().lower()
	return ' '.join(clean.split())

DEPARTMENT_CODE_MAP = {
	'college department': 'COL',
	'college': 'COL',
	'senior high school': 'SHS',
	'senior high school department': 'SHS',
	'junior high school': 'JHS',
	'jhs': 'JHS',
	'grade school': 'GS',
	'grade school department': 'GS',
}


@dataclass
class ArchiveRow:
	id: int
	storage_path: str
	validation_status: str


def get_db_kind() -> str:
	return os.getenv('DB_CONNECTION', 'mysql').lower()


def now_sql() -> str:
	return datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')


def connect_db() -> Any:
	kind = get_db_kind()

	if kind == 'sqlite':
		database = os.getenv('DB_DATABASE', 'database/database.sqlite')
		if not os.path.isabs(database):
			database = str(Path(__file__).resolve().parents[1] / 'web' / database)
		conn = sqlite3.connect(database)
		conn.row_factory = sqlite3.Row
		return conn

	host = os.getenv('DB_HOST', '127.0.0.1')
	port = int(os.getenv('DB_PORT', '3306'))
	database = os.getenv('DB_DATABASE', '')
	user = os.getenv('DB_USERNAME', '')
	password = os.getenv('DB_PASSWORD', '')

	if database == '' or user == '':
		raise RuntimeError('DB_DATABASE and DB_USERNAME must be set for MySQL processing.')

	return pymysql.connect(
		host=host,
		port=port,
		user=user,
		password=password,
		database=database,
		charset='utf8mb4',
		cursorclass=pymysql.cursors.DictCursor,
		autocommit=False,
	)


def is_sqlite_conn(conn: Any) -> bool:
	return isinstance(conn, sqlite3.Connection)


def adapt_query(conn: Any, query: str) -> str:
	if is_sqlite_conn(conn):
		return query.replace('%s', '?')
	return query


def fetch_archive(conn: Any, archive_id: int) -> ArchiveRow:
	with conn.cursor() as cursor:
		cursor.execute(
			adapt_query(conn, 'SELECT id, storage_path, validation_status FROM csv_archives WHERE id = %s'),
			(archive_id,),
		)
		row = cursor.fetchone()

	if not row:
		raise RuntimeError(f'Archive {archive_id} not found.')

	return ArchiveRow(
		id=int(row['id']),
		storage_path=str(row['storage_path'] or ''),
		validation_status=str(row['validation_status'] or 'rejected'),
	)


def normalize_text_series(series: pd.Series) -> pd.Series:
	return series.astype(str).fillna('').str.strip()


def validate_headers(df: pd.DataFrame) -> bool:
	normalized_actual = [normalize_header_name(str(col)) for col in df.columns]
	normalized_expected = [normalize_header_name(col) for col in EXPECTED_HEADERS]
	return normalized_actual == normalized_expected


def build_dataframe(csv_file: Path) -> pd.DataFrame:
	df = pd.read_csv(
		csv_file,
		dtype=str,
		keep_default_na=False,
		sep=None,
		engine='python',
		encoding='utf-8-sig',
	)

	rename_map: dict[str, str] = {}
	normalized_actual = [normalize_header_name(str(col)) for col in df.columns]

	for expected in EXPECTED_HEADERS:
		normalized_expected = normalize_header_name(expected)
		if normalized_expected in normalized_actual:
			index = normalized_actual.index(normalized_expected)
			rename_map[str(df.columns[index])] = expected

	if rename_map:
		df = df.rename(columns=rename_map)

	for column in df.columns:
		df[column] = normalize_text_series(df[column])
	return df


def compute_quality_metrics(df: pd.DataFrame) -> dict[str, float]:
	row_count = len(df)
	if row_count == 0:
		return {
			'department_consistency': 0.0,
			'missing_field_completion': 0.0,
		}

	required_columns = [
		'Display name',
		'User principal name',
		'First name',
		'Last name',
		'Licenses',
	]

	missing_mask = df[required_columns].apply(lambda col: col.str.strip() == '').any(axis=1)
	completion = (1.0 - (missing_mask.sum() / row_count)) * 100.0

	department_normalized = df['Department'].str.strip().str.lower()
	consistent = department_normalized.isin(DEPARTMENT_CODE_MAP.keys())
	consistency = (consistent.sum() / row_count) * 100.0

	return {
		'department_consistency': round(float(consistency), 2),
		'missing_field_completion': round(float(completion), 2),
	}


def detect_anomalies(df: pd.DataFrame) -> pd.Series:
	missing_title = (df['Title'].str.strip() == '').astype(int)
	missing_department = (df['Department'].str.strip() == '').astype(int)
	a1_student = (
		df['Licenses'].str.lower().str.contains('a1 for students', regex=False)
		& df['Title'].str.lower().str.contains('student', regex=False)
	).astype(int)
	duplicate_name = df.duplicated(['Display name', 'First name', 'Last name'], keep=False).astype(int)
	duplicate_upn = df['User principal name'].duplicated(keep=False).astype(int)

	features = np.column_stack([
		missing_title.to_numpy(dtype=float),
		missing_department.to_numpy(dtype=float),
		a1_student.to_numpy(dtype=float),
		duplicate_name.to_numpy(dtype=float),
		duplicate_upn.to_numpy(dtype=float),
	])

	if IsolationForest is not None and len(df) >= 25:
		model = IsolationForest(contamination=0.08, random_state=42)
		predictions = model.fit_predict(features)
		ml_flags = predictions == -1
	else:
		ml_flags = (missing_title + missing_department + duplicate_name + duplicate_upn >= 2).to_numpy(dtype=bool)

	return pd.Series(ml_flags | duplicate_upn.astype(bool) | duplicate_name.astype(bool), index=df.index)


def derive_department_code(value: str) -> str:
	return DEPARTMENT_CODE_MAP.get(value.strip().lower(), '')


def mysql_many_placeholder(column_count: int) -> str:
	return '(' + ','.join(['%s'] * column_count) + ')'


def delete_existing_records(conn: Any, archive_id: int) -> None:
	with conn.cursor() as cursor:
		cursor.execute(adapt_query(conn, 'DELETE FROM account_records WHERE csv_archive_id = %s'), (archive_id,))
		cursor.execute(adapt_query(conn, 'DELETE FROM risky_signin_events WHERE csv_archive_id = %s'), (archive_id,))


def insert_account_records(conn: Any, archive_id: int, df: pd.DataFrame, anomaly_flags: pd.Series) -> None:
	records: list[tuple[Any, ...]] = []
	now_value = now_sql()

	duplicate_mask = (
		df.duplicated(['Display name', 'First name', 'Last name'], keep=False)
		| df['User principal name'].duplicated(keep=False)
	)

	for index, row in df.iterrows():
		department = str(row.get('Department', '')).strip()
		title = str(row.get('Title', '')).strip()
		licenses = str(row.get('Licenses', '')).strip()
		upn = str(row.get('User principal name', '')).strip()

		records.append(
			(
				archive_id,
				str(row.get('Display name', '')).strip() or None,
				upn or None,
				str(row.get('First name', '')).strip() or None,
				str(row.get('Last name', '')).strip() or None,
				title or None,
				department or None,
				licenses or None,
				str(row.get('Password', '')).strip() or None,
				derive_department_code(department) or None,
				int(bool(anomaly_flags.iloc[index])),
				0,
				int(bool(duplicate_mask.iloc[index])),
				json.dumps(row.to_dict(), ensure_ascii=True),
				now_value,
				now_value,
			)
		)

	if not records:
		return

	with conn.cursor() as cursor:
		cursor.executemany(
			adapt_query(
				conn,
			f'''
			INSERT INTO account_records (
				csv_archive_id,
				display_name,
				user_principal_name,
				first_name,
				last_name,
				title,
				department,
				licenses,
				password,
				derived_department_code,
				risk_flag,
				blocked,
				is_duplicate,
				raw_payload,
				created_at,
				updated_at
			) VALUES {mysql_many_placeholder(16)}
			''',
			),
			records,
		)


def insert_risky_events(conn: Any, archive_id: int, df: pd.DataFrame, anomaly_flags: pd.Series) -> int:
	risky_rows = df[anomaly_flags]
	if risky_rows.empty:
		return 0

	rows: list[tuple[Any, ...]] = []
	now_value = now_sql()

	for _, row in risky_rows.iterrows():
		license_text = str(row.get('Licenses', '')).lower()
		risk_level = 'high' if 'a1 for students' in license_text else 'medium'

		payload = {
			'source': 'python-worker',
			'reason': 'anomaly-detection',
			'row': row.to_dict(),
		}

		rows.append(
			(
				archive_id,
				str(row.get('User principal name', '')).strip() or 'unknown@pccnet.edu.ph',
				risk_level,
				'Anomalous account profile from imported CSV',
				'PCCNET Internal',
				now_value,
				json.dumps(payload, ensure_ascii=True),
				now_value,
				now_value,
			)
		)

	with conn.cursor() as cursor:
		cursor.executemany(
			adapt_query(
				conn,
			f'''
			INSERT INTO risky_signin_events (
				csv_archive_id,
				user_principal_name,
				risk_level,
				risk_event,
				location,
				occurred_at,
				raw_payload,
				created_at,
				updated_at
			) VALUES {mysql_many_placeholder(9)}
			''',
			),
			rows,
		)

	return len(rows)


def build_trend_metrics(df: pd.DataFrame, anomaly_flags: pd.Series) -> dict[str, Any]:
	total = len(df)
	risky = int(anomaly_flags.sum())
	duplicate = int(df['User principal name'].duplicated(keep=False).sum())
	a3_count = int(df['Licenses'].str.lower().str.contains('a3', regex=False).sum())
	a3_ratio = round((a3_count / total) * 100.0, 2) if total > 0 else 0.0

	if total >= 7:
		buckets = np.array_split(anomaly_flags.astype(int).to_numpy(), 7)
		risky_series = np.array([bucket.mean() if len(bucket) else 0.0 for bucket in buckets], dtype=float)
	else:
		risky_series = np.array([anomaly_flags.astype(int).mean() if total else 0.0], dtype=float)

	if risky_series.size >= 2:
		x_axis = np.arange(risky_series.size)
		slope, intercept = np.polyfit(x_axis, risky_series, 1)
		predicted_ratio = intercept + slope * (risky_series.size)
	else:
		predicted_ratio = risky_series[0] if risky_series.size == 1 else 0.0

	predicted_ratio = float(np.clip(predicted_ratio, 0.0, 1.0))
	predicted_next_cycle_risky = int(round(predicted_ratio * total))

	return {
		'total_accounts': total,
		'risky_accounts': risky,
		'duplicate_accounts': duplicate,
		'a3_ratio': a3_ratio,
		'predicted_next_cycle_risky': predicted_next_cycle_risky,
		'generated_at': datetime.now(timezone.utc).isoformat(),
	}


def write_summary(storage_root: Path, archive_id: int, summary: dict[str, Any]) -> None:
	analytics_dir = storage_root / 'analytics'
	analytics_dir.mkdir(parents=True, exist_ok=True)
	target = analytics_dir / f'archive_{archive_id}_summary.json'
	target.write_text(json.dumps(summary, ensure_ascii=True, indent=2), encoding='utf-8')


def update_archive_success(
	conn: Any,
	archive_id: int,
	row_count: int,
	quality: dict[str, float],
	summary: dict[str, Any],
) -> None:
	notes = (
		'CSV parsed by Python worker. '
		f"Department consistency: {quality['department_consistency']}%. "
		f"Missing-field completion: {quality['missing_field_completion']}%. "
		f"Predicted next-cycle risky accounts: {summary['predicted_next_cycle_risky']}."
	)

	with conn.cursor() as cursor:
		cursor.execute(
			adapt_query(
				conn,
			'''
			UPDATE csv_archives
			SET validation_status = %s,
				row_count = %s,
				validation_notes = %s,
				imported_at = %s,
				updated_at = %s
			WHERE id = %s
			''',
			),
			('accepted', row_count, notes, now_sql(), now_sql(), archive_id),
		)


def update_archive_failure(conn: Any, archive_id: int, reason: str) -> None:
	with conn.cursor() as cursor:
		cursor.execute(
			adapt_query(
				conn,
			'''
			UPDATE csv_archives
			SET validation_status = %s,
				validation_notes = %s,
				updated_at = %s
			WHERE id = %s
			''',
			),
			('rejected', reason[:1000], now_sql(), archive_id),
		)


def parse_csv_archive(archive_id: int, storage_root: Path) -> dict[str, Any]:
	conn = connect_db()

	try:
		archive = fetch_archive(conn, archive_id)
		csv_path = storage_root / archive.storage_path

		if not csv_path.exists():
			raise RuntimeError(f'CSV file not found for archive {archive_id}: {csv_path}')

		df = build_dataframe(csv_path)
		if not validate_headers(df):
			update_archive_failure(conn, archive_id, 'CSV header mismatch detected by Python worker.')
			conn.commit()
			return {
				'archive_id': archive_id,
				'status': 'rejected',
				'summary': 'Header mismatch detected by Python worker.',
			}

		quality = compute_quality_metrics(df)
		anomaly_flags = detect_anomalies(df)

		delete_existing_records(conn, archive_id)
		insert_account_records(conn, archive_id, df, anomaly_flags)
		risky_count = insert_risky_events(conn, archive_id, df, anomaly_flags)

		summary = build_trend_metrics(df, anomaly_flags)
		summary['archive_id'] = archive_id
		summary['risky_events_inserted'] = risky_count
		summary['department_consistency'] = quality['department_consistency']
		summary['missing_field_completion'] = quality['missing_field_completion']

		write_summary(storage_root, archive_id, summary)
		update_archive_success(conn, archive_id, len(df), quality, summary)
		conn.commit()

		return {
			'archive_id': archive_id,
			'status': 'processed',
			'summary': (
				f"rows={len(df)}, risky={summary['risky_accounts']}, "
				f"predicted_next_cycle_risky={summary['predicted_next_cycle_risky']}"
			),
		}
	except Exception as exc:
		try:
			update_archive_failure(conn, archive_id, f'Python worker failed: {exc}')
			conn.commit()
		except Exception:
			pass

		raise
	finally:
		conn.close()


def build_parser() -> argparse.ArgumentParser:
	parser = argparse.ArgumentParser(description='PCCNET analytics worker')
	subparsers = parser.add_subparsers(dest='command', required=True)

	parse_csv_cmd = subparsers.add_parser('parse-csv', help='Parse and ingest archive CSV into database')
	parse_csv_cmd.add_argument('--archive-id', type=int, required=True)
	parse_csv_cmd.add_argument('--storage-root', type=str, required=True)

	return parser


def main() -> None:
	parser = build_parser()
	args = parser.parse_args()

	if args.command == 'parse-csv':
		storage_root = Path(args.storage_root).resolve()
		result = parse_csv_archive(archive_id=args.archive_id, storage_root=storage_root)
		print(json.dumps(result, ensure_ascii=True))


if __name__ == '__main__':
	main()