import { useEffect } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { examActions } from '../lib/examActions'
import { Hub } from './exam/Hub'
import { ProfilePage } from './exam/Profile'
import { SubjectPage } from './exam/Subject'
import { PracticePage } from './exam/Practice'
import { MockLobby, MockRoom } from './exam/Mock'
import { HistoryPage, ResultPage, ReviewPage } from './exam/Result'
import { InterviewHome, InterviewSessionPage, Round2Hub, WritingStudio } from './exam/Round2'
import { LibraryPage } from './exam/Library'
import { NotFound } from './NotFound'
import '../styles/exam.css'

/**
 * Khu Ôn thi (Exam Studio). Route cũ (/on-thi, /kien-thuc, /tieng-anh, /thi-viet, /thi-viet/:id, /on-lai,
 * /nguon, /luyen, /ket-qua/:id) được giữ nguyên để liên kết/bookmark cũ vẫn mở được.
 */
export function ExamPrepPage() {
  const nav = useNavigate()
  // Mở app sau khi bài thi đã quá hạn (khóa máy, tắt app, offline): tự nộp đúng một lần rồi mở kết quả.
  useEffect(() => {
    const r = examActions.finishExpired()
    if (r) nav(`/on-thi/ket-qua/${r.id}?het-gio=1`, { replace: true })
  }, [nav])
  return (
    <Routes>
      <Route index element={<Hub />} />
      <Route path="ho-so" element={<ProfilePage />} />
      <Route path="kien-thuc" element={<SubjectPage key="law" subject="law" />} />
      <Route path="tieng-anh" element={<SubjectPage key="english" subject="english" />} />
      <Route path="luyen" element={<PracticePage />} />
      <Route path="thi-thu" element={<MockLobby />} />
      <Route path="phong-thi" element={<MockRoom />} />
      <Route path="ket-qua/:id" element={<ResultPage />} />
      <Route path="lich-su" element={<HistoryPage />} />
      <Route path="on-lai" element={<ReviewPage />} />
      <Route path="vong-2" element={<Round2Hub />} />
      <Route path="thi-viet" element={<Navigate to="/on-thi/vong-2" replace />} />
      <Route path="thi-viet/:id" element={<WritingStudio />} />
      <Route path="phong-van" element={<InterviewHome />} />
      <Route path="phong-van/:id" element={<InterviewSessionPage />} />
      <Route path="nguon" element={<LibraryPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
