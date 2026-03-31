import sqlite3

conn = sqlite3.connect('backend/student_performance.db')
c = conn.cursor()

print('=== TABLES ===')
c.execute("SELECT name FROM sqlite_master WHERE type='table'")
print([r[0] for r in c.fetchall()])

print()
print('=== USERS ===')
c.execute('SELECT id, email, full_name, role FROM users')
for row in c.fetchall():
    print(f'  ID:{row[0]} | {row[1]} | {row[2]} | Role:{row[3]}')

print()
print('=== PREDICTIONS ===')
c.execute('SELECT id, student_id, attendance_avg, study_hours_avg, prev_exam_avg, assignment_avg, predicted_score, predicted_status FROM predictions')
rows = c.fetchall()
if rows:
    for row in rows:
        print(f'  ID:{row[0]} | Student:{row[1]} | Att:{row[2]:.0f} | Hrs:{row[3]:.0f} | Exam:{row[4]:.0f} | Asn:{row[5]:.0f} | Score:{row[6]:.1f}% | {row[7]}')
else:
    print('  (no predictions yet)')

conn.close()
