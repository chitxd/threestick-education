/* ==========================================================================
   srs.js — Lặp lại ngắt quãng (Spaced Repetition) đơn giản
   --------------------------------------------------------------------------
   Trạng thái thẻ: new (Mới) → learning (Đang học) → mastered (Đã thuộc)
   1 · Chưa nhớ      : quay lại sau ~1 phút, reset chuỗi nhớ
   2 · Nhớ mang máng : ôn lại sau ≥ 1 ngày, trạng thái "Đang học"
   3 · Đã thuộc      : khoảng cách tăng dần 1 → 3 → 7 → 14 → 30 → 60 → 120 ngày
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const MINUTE = 60 * 1000;
  const DAY = 24 * 60 * MINUTE;
  const INTERVALS = [1, 3, 7, 14, 30, 60, 120]; // ngày

  const STATUS_LABEL = { new: 'Mới', learning: 'Đang học', mastered: 'Đã thuộc' };

  const initial = () => ({
    status: 'new',
    streak: 0,     // số lần "Đã thuộc" liên tiếp
    interval: 0,   // khoảng cách hiện tại (ngày)
    due: 0,        // thời điểm đến hạn (ms)
    reviews: 0,
    lapses: 0,
    lastReviewed: null,
  });

  /** Tính trạng thái mới sau khi người dùng đánh giá (rating: 1 | 2 | 3) */
  function grade(srs, rating, now = Date.now()) {
    const s = { ...initial(), ...srs, reviews: (srs.reviews || 0) + 1, lastReviewed: now };

    if (rating === 1) {
      s.status = 'learning';
      s.streak = 0;
      s.interval = 0;
      s.lapses += 1;
      s.due = now + MINUTE;
    } else if (rating === 2) {
      s.status = 'learning';
      s.interval = s.interval >= 1 ? Math.max(1, Math.round(s.interval * 1.2)) : 1;
      s.due = now + s.interval * DAY;
    } else {
      s.streak += 1;
      s.status = 'mastered';
      s.interval = Math.max(INTERVALS[Math.min(s.streak - 1, INTERVALS.length - 1)], s.interval);
      s.due = now + s.interval * DAY;
    }
    return s;
  }

  /** Thẻ đã học và đã đến hạn ôn */
  const isDue = (srs, now = Date.now()) => srs.status !== 'new' && srs.due <= now;

  function formatDuration(ms) {
    const minutes = Math.round(ms / MINUTE);
    if (minutes < 60) return `${Math.max(1, minutes)} phút`;
    const days = Math.round(ms / DAY);
    if (days < 30) return `${days} ngày`;
    return `${Math.round(days / 30)} tháng`;
  }

  /** Mô tả khoảng cách ôn tiếp theo nếu chọn rating (để hiển thị trên nút) */
  const preview = (srs, rating) => formatDuration(grade(srs, rating, 0).due);

  FC.srs = { initial, grade, isDue, preview, STATUS_LABEL };
})(window.FC);
