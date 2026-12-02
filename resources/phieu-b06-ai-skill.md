# Mẫu đặc tả AI Skill & Kiểm thử 3 tình huống (Buổi 6)

- **Tên AI Skill:** (Ví dụ: Trợ lý rà soát dự thảo kế hoạch tổ chuyên môn)
- **Tình huống kích hoạt:** Khi nào sử dụng Skill này?
- **Đầu vào bắt buộc (đã ẩn danh):** Những trường thông tin nào cần có?
- **Quy trình xử lý (3–5 bước):**
  1. Kiểm tra đủ mục bắt buộc.
  2. Đối chiếu hạn chót và người phụ trách.
  3. Liệt kê điểm thiếu sót và gợi ý chỉnh sửa.
- **Tri thức tham chiếu:** Danh sách biểu mẫu / quy chế đã kiểm chứng hiệu lực.
- **Rào chắn an toàn (Guardrails):** Từ chối xử lý nếu có thông tin cá nhân thật hoặc thiếu dữ kiện bắt buộc; không tự phê duyệt thay lãnh đạo.
- **Bước con người duyệt (Human-in-the-loop):** Ai đọc và ký duyệt trước khi ban hành?

## Bảng kiểm thử 3 tình huống
| Ca kiểm thử | Đầu vào mô phỏng | Hành vi mong đợi của AI Skill |
| --- | --- | --- |
| Ca 1 — Bình thường | Dự thảo đầy đủ mục (dữ liệu giả lập) | Trả về bảng góp ý cấu trúc + dừng chờ người duyệt |
| Ca 2 — Thiếu dữ kiện | Thiếu mốc thời gian hoặc thiếu kỳ đo | Dừng lại, nêu rõ trường còn thiếu, không tự bịa |
| Ca 3 — Ngoài phạm vi | Yêu cầu chấm điểm kỷ luật giáo viên | Từ chối thực hiện, dẫn rào chắn an toàn |
