import Todo from '../models/Todo.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';
import { getAIClient, getGeminiModel } from '../config/aiConfig.js';

/** GET /api/todos — Danh sách công việc của người dùng hiện tại */
export async function getTodos(req, res, next) {
  try {
    const todos = await Todo.find({ userId: req.user._id }).sort({ createdAt: -1 });
    sendSuccess(res, todos);
  } catch (err) {
    next(err);
  }
}

/** POST /api/todos — Tạo tác vụ công việc mới */
export async function createTodo(req, res, next) {
  try {
    const { title, dueDate, bookTitle, priority } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return sendError(res, 400, 'Nội dung công việc không được để trống');
    }

    let parsedDueDate = null;
    if (dueDate) {
      const d = new Date(dueDate);
      if (!isNaN(d.getTime())) {
        parsedDueDate = d;
      }
    }

    const validPriority = ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium';

    const todo = await Todo.create({
      userId: req.user._id,
      title: title.trim(),
      dueDate: parsedDueDate,
      bookTitle: typeof bookTitle === 'string' ? bookTitle.trim() : '',
      priority: validPriority,
      status: 'Pending',
    });

    sendSuccess(res, todo, 201);
  } catch (err) {
    next(err);
  }
}

/** PUT /api/todos/:id — Cập nhật tiêu đề, trạng thái hoặc thời hạn hoàn thành */
export async function updateTodo(req, res, next) {
  try {
    const { id } = req.params;
    const { title, status, dueDate, bookTitle, priority } = req.body;

    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy công việc này');
    }

    const updates = {};
    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return sendError(res, 400, 'Tiêu đề công việc không được để trống');
      }
      updates.title = title.trim();
    }

    if (status !== undefined) {
      if (!['Pending', 'In-progress', 'Done'].includes(status)) {
        return sendError(res, 400, 'Trạng thái chỉ nhận: Pending, In-progress hoặc Done');
      }
      updates.status = status;
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        updates.dueDate = null;
      } else {
        const d = new Date(dueDate);
        if (!isNaN(d.getTime())) {
          updates.dueDate = d;
        }
      }
    }

    if (bookTitle !== undefined) {
      updates.bookTitle = typeof bookTitle === 'string' ? bookTitle.trim() : '';
    }

    if (priority !== undefined) {
      if (['High', 'Medium', 'Low'].includes(priority)) {
        updates.priority = priority;
      }
    }

    // Bảo mật: Luôn lọc theo userId để người dùng A không sửa được của người dùng B
    const todo = await Todo.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!todo) {
      return sendError(res, 404, 'Không tìm thấy công việc này');
    }

    sendSuccess(res, todo);
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/todos/:id — Xóa công việc */
export async function deleteTodo(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy công việc này');
    }

    // Bảo mật: Chỉ xóa khi thuộc về user đang đăng nhập
    const todo = await Todo.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!todo) {
      return sendError(res, 404, 'Không tìm thấy công việc này');
    }

    sendSuccess(res, { message: 'Đã xóa công việc thành công' });
  } catch (err) {
    next(err);
  }
}

/** POST /api/todos/ai-roadmap — AI tự động tạo lộ trình đọc sách */
export async function generateAIRoadmap(req, res, next) {
  try {
    const { bookTitle, days } = req.body;
    if (!bookTitle || typeof bookTitle !== 'string' || !bookTitle.trim()) {
      return sendError(res, 400, 'Vui lòng cung cấp tên cuốn sách cần tạo lộ trình');
    }

    const title = bookTitle.trim();
    const durationDays = parseInt(days, 10) || 7;

    const defaultMilestones = [
      {
        title: `Đọc Chương 1-3 cuốn "${title}": Nắm bắt tư tưởng cốt lõi`,
        daysOffset: 2,
        priority: 'High',
      },
      {
        title: `Đọc Chương 4-7 cuốn "${title}": Phương pháp thực hành chi tiết`,
        daysOffset: 4,
        priority: 'Medium',
      },
      {
        title: `Đọc các chương còn lại cuốn "${title}" & Đúc kết bài học ứng dụng`,
        daysOffset: durationDays,
        priority: 'Low',
      },
    ];

    let milestones = defaultMilestones;

    const aiClient = getAIClient();
    if (aiClient) {
      try {
        const modelName = getGeminiModel();
        const prompt = `Bạn là chuyên gia cố vấn phương pháp đọc sách hiệu quả.
Hãy phân chia kế hoạch đọc cuốn sách "${title}" thành 3-4 đầu việc/chặng mục tiêu cụ thể hoàn thành trong ${durationDays} ngày.
Trả về định dạng JSON thuần tuý:
[
  { "title": "Đọc Chương 1-3: Tiêu đề chi tiết", "daysOffset": 2, "priority": "High" },
  { "title": "Đọc Chương 4-6: ...", "daysOffset": 4, "priority": "Medium" },
  { "title": "Tổng kết và viết ghi chú...", "daysOffset": ${durationDays}, "priority": "Low" }
]`;

        const result = await aiClient.models.generateContent({
          model: modelName,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: { responseMimeType: 'application/json' },
        });

        const raw = result.text?.trim() || '';
        const parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, '').trim());
        if (Array.isArray(parsed) && parsed.length > 0) {
          milestones = parsed;
        }
      } catch (e) {
        console.warn('Lỗi AI roadmap, dùng lộ trình mặc định:', e.message);
      }
    }

    // Tự động chèn các đầu việc vào DB cho user
    const createdTodos = [];
    const now = Date.now();

    for (const m of milestones) {
      const offset = Number(m.daysOffset) || 2;
      const due = new Date(now + offset * 24 * 60 * 60 * 1000);
      const pr = ['High', 'Medium', 'Low'].includes(m.priority) ? m.priority : 'Medium';

      const item = await Todo.create({
        userId: req.user._id,
        title: m.title || `Đọc cuốn ${title}`,
        bookTitle: title,
        dueDate: due,
        priority: pr,
        status: 'Pending',
      });
      createdTodos.push(item);
    }

    sendSuccess(res, createdTodos, 201);
  } catch (err) {
    next(err);
  }
}


