/** Checklist duyệt dùng chung (bài L11, hồ sơ capstone, export). */
export const REVIEW_CHECKS = [
  { id: 'facts-traced', group: 'Nội dung', label: 'Mọi khẳng định truy được về bảng dữ kiện với trạng thái phù hợp' },
  { id: 'unverified-marked', group: 'Nội dung', label: 'Không trình bày điều chưa xác minh như sự thật' },
  { id: 'names', group: 'Nội dung', label: 'Tên, chức danh, địa danh, con số trên chữ màn hình đã đối chiếu' },
  { id: 'reply', group: 'Nội dung', label: 'Bên bị nêu tên đã được đề nghị phản hồi; phản hồi được thể hiện công bằng' },
  { id: 'protect', group: 'Nội dung', label: 'Không lộ danh tính người cần bảo vệ; có sự đồng ý khi cần' },
  { id: 'headline', group: 'Nội dung', label: 'Tiêu đề / lời dẫn không vượt quá điều nội dung chứng minh' },
  { id: 'visual-match', group: 'Nội dung', label: 'Hình khớp lời; hình tư liệu / minh họa được ghi chú' },
  { id: 'rights', group: 'Nội dung', label: 'Quyền sử dụng tư liệu, nhạc đã được kiểm tra' },
  { id: 'duration', group: 'Kỹ thuật', label: 'Thời lượng đúng mục tiêu / rundown' },
  { id: 'audio', group: 'Kỹ thuật', label: 'Âm thanh rõ, không méo, mức đồng đều (theo chuẩn của đơn vị)' },
  { id: 'picture', group: 'Kỹ thuật', label: 'Hình không lỗi (khung đen, nháy, xuất file)' },
  { id: 'access', group: 'Kỹ thuật', label: 'Phụ đề / mô tả ảnh cho bản số khi có' },
] as const
