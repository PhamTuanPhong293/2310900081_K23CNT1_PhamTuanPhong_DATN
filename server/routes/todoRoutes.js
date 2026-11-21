import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  generateAIRoadmap,
} from '../controllers/todoController.js';
import { protect } from '../middleware/authMiddleware.js';

export function registerTodoRoutes(router) {
  router.get('/api/todos', protect, getTodos);
  router.post('/api/todos', protect, createTodo);
  router.post('/api/todos/ai-roadmap', protect, generateAIRoadmap);
  router.put('/api/todos/:id', protect, updateTodo);
  router.delete('/api/todos/:id', protect, deleteTodo);
}

