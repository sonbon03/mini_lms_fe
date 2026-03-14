# Mini LMS - Frontend

## Cách dựng project

```bash
yarn install
yarn dev
```

Frontend chạy tại `http://localhost:3001`, gọi API tại `http://localhost:8080/api`.



## Các endpoint chính

### Parents

```
POST /api/parents              Tạo phụ huynh
GET  /api/parents              Danh sách phụ huynh
GET  /api/parents/{id}         Chi tiết phụ huynh (kèm danh sách học sinh)
```

Ví dụ:
```bash
curl -X POST http://localhost:8080/api/parents \
  -H "Content-Type: application/json" \
  -d '{"name": "Nguyễn Văn A", "phone": "0901234567", "email": "a@email.com"}'
```

### Students

```
POST /api/students             Tạo học sinh (gắn parent_id)
GET  /api/students             Danh sách học sinh
GET  /api/students/{id}        Chi tiết học sinh (kèm thông tin phụ huynh)
```

Ví dụ:
```bash
curl -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{"name": "Nguyễn Văn B", "dob": "2010-05-15", "gender": "male", "current_grade": "10", "parent_id": 1}'
```

### Classes

```
POST /api/classes              Tạo lớp mới
GET  /api/classes              Danh sách tất cả lớp
GET  /api/classes?day=Monday   Lọc lớp theo ngày
```

Ví dụ:
```bash
curl -X POST http://localhost:8080/api/classes \
  -H "Content-Type: application/json" \
  -d '{"name": "Toán nâng cao K10", "subject": "Toán", "day_of_week": "Monday", "time_slot": "08:00-09:30", "teacher_name": "Thầy Hùng", "max_students": 30}'
```

### Class Registrations

```
POST   /api/classes/{class_id}/register    Đăng ký học sinh vào lớp
DELETE /api/registrations/{id}             Hủy đăng ký (hoàn buổi nếu hủy trước 24h)
```

Ví dụ:
```bash
curl -X POST http://localhost:8080/api/classes/1/register \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1}'
```

Kiểm tra tự động:
- Không cho đăng ký nếu lớp đã đạt `max_students`
- Không cho đăng ký nếu học sinh đã có lớp trùng `time_slot` cùng `day_of_week`
- Chỉ được đăng ký nếu gói học còn hiệu lực và `used_sessions < total_sessions`

### Subscriptions

```
POST /api/subscriptions            Tạo gói học
GET  /api/subscriptions            Danh sách gói học
GET  /api/subscriptions/{id}       Chi tiết gói học
POST /api/subscriptions/{id}/use   Đánh dấu đã dùng 1 buổi
```

Ví dụ:
```bash
curl -X POST http://localhost:8080/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1, "package_name": "Gói 20 buổi Toán", "start_date": "2026-03-01", "end_date": "2026-06-30", "total_sessions": 20}'
```
