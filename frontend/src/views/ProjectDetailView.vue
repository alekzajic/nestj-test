<template>
  <div class="project-detail">
    <header class="page-header">
      <div class="header-left">
        <RouterLink to="/" class="back-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Back
        </RouterLink>
        <div v-if="projectStore.currentProject">
          <div class="project-title-row">
            <div class="project-dot" :style="{ background: projectStore.currentProject.color }"></div>
            <h1>{{ projectStore.currentProject.name }}</h1>
          </div>
          <p class="page-subtitle">{{ projectStore.currentProject.description }}</p>
        </div>
      </div>
      <button class="btn-primary" @click="showCreateTask = true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add Task
      </button>
    </header>

    <!-- Task Board (Kanban-style columns) -->
    <div class="task-board">
      <div v-for="column in columns" :key="column.status" class="task-column">
        <div class="column-header">
          <span class="column-dot" :style="{ background: column.color }"></span>
          <h3>{{ column.label }}</h3>
          <span class="column-count">{{ getTasksByStatus(column.status).length }}</span>
        </div>
        <div class="column-tasks">
          <div
            v-for="task in getTasksByStatus(column.status)"
            :key="task.id"
            class="task-card"
          >
            <div class="task-card-header">
              <span class="priority-badge" :class="`priority-${task.priority.toLowerCase()}`">
                {{ task.priority }}
              </span>
              <button class="task-menu" @click.stop="deleteTaskHandler(task.id)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
            <h4>{{ task.title }}</h4>
            <p v-if="task.description" class="task-desc">{{ task.description }}</p>
            <div class="task-card-footer">
              <select
                class="status-select"
                :value="task.status"
                @change="updateStatus(task.id, ($event.target as HTMLSelectElement).value as TaskStatus)"
              >
                <option value="TODO">Todo</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
              <span v-if="task.dueDate" class="due-date">
                {{ new Date(task.dueDate).toLocaleDateString() }}
              </span>
            </div>
          </div>
          <div v-if="getTasksByStatus(column.status).length === 0" class="column-empty">
            No tasks
          </div>
        </div>
      </div>
    </div>

    <!-- Create Task Modal -->
    <Teleport to="body">
      <div v-if="showCreateTask" class="modal-overlay" @click.self="showCreateTask = false">
        <div class="modal">
          <h2>Add New Task</h2>
          <form @submit.prevent="handleCreateTask">
            <div class="form-group">
              <label for="task-title">Title</label>
              <input id="task-title" v-model="newTask.title" type="text" placeholder="Task title..." required />
            </div>
            <div class="form-group">
              <label for="task-desc">Description</label>
              <textarea id="task-desc" v-model="newTask.description" placeholder="Optional description..." rows="3"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="task-priority">Priority</label>
                <select id="task-priority" v-model="newTask.priority">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div class="form-group">
                <label for="task-due">Due Date</label>
                <input id="task-due" v-model="newTask.dueDate" type="date" />
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" @click="showCreateTask = false">Cancel</button>
              <button type="submit" class="btn-primary">Create Task</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue';
import { RouterLink } from 'vue-router';
import { useProjectStore } from '@/stores/projects';
import { useTaskStore } from '@/stores/tasks';
import type { TaskStatus } from '@/types';

const props = defineProps<{ id: string }>();

const projectStore = useProjectStore();
const taskStore = useTaskStore();

const showCreateTask = ref(false);

const columns = [
  { status: 'TODO' as TaskStatus, label: 'To Do', color: '#94a3b8' },
  { status: 'IN_PROGRESS' as TaskStatus, label: 'In Progress', color: '#f59e0b' },
  { status: 'DONE' as TaskStatus, label: 'Done', color: '#22c55e' },
];

const newTask = reactive({
  title: '',
  description: '',
  priority: 'MEDIUM' as const,
  dueDate: '',
});

function getTasksByStatus(status: TaskStatus) {
  return taskStore.tasks.filter((t) => t.status === status);
}

async function updateStatus(taskId: string, status: TaskStatus) {
  await taskStore.updateTask(taskId, { status });
}

async function deleteTaskHandler(taskId: string) {
  await taskStore.deleteTask(taskId);
}

async function handleCreateTask() {
  await taskStore.createTask({
    title: newTask.title,
    description: newTask.description,
    status: 'TODO',
    priority: newTask.priority,
    dueDate: newTask.dueDate || null,
    projectId: props.id,
  });
  showCreateTask.value = false;
  newTask.title = '';
  newTask.description = '';
  newTask.priority = 'MEDIUM';
  newTask.dueDate = '';
}

onMounted(() => {
  projectStore.fetchProject(props.id);
  taskStore.fetchTasksByProject(props.id);
});
</script>

<style scoped>
.project-detail {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  transition: color 0.2s ease;
}

.back-link:hover {
  color: var(--color-text);
}

.project-title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.project-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.page-header h1 {
  font-size: 1.75rem;
  font-weight: 700;
}

.page-subtitle {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  padding-left: 1.625rem;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  background: var(--color-surface-lighter);
  color: var(--color-text);
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: var(--color-text-muted);
}

/* Kanban Board */
.task-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
}

.task-column {
  background: var(--color-surface-light);
  border: 1px solid var(--color-surface-lighter);
  border-radius: var(--radius);
  padding: 1rem;
  min-height: 400px;
}

.column-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-surface-lighter);
}

.column-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.column-header h3 {
  font-size: 0.875rem;
  font-weight: 600;
  flex: 1;
}

.column-count {
  font-size: 0.75rem;
  background: var(--color-surface);
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  color: var(--color-text-muted);
}

.column-tasks {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.column-empty {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--color-surface-lighter);
  font-size: 0.8125rem;
}

.task-card {
  background: var(--color-surface);
  border: 1px solid var(--color-surface-lighter);
  border-radius: 0.625rem;
  padding: 1rem;
  transition: all 0.2s ease;
}

.task-card:hover {
  border-color: var(--color-primary);
  transform: translateY(-1px);
}

.task-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.priority-badge {
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
}

.priority-low { background: rgba(148, 163, 184, 0.2); color: #94a3b8; }
.priority-medium { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
.priority-high { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
.priority-urgent { background: rgba(239, 68, 68, 0.2); color: #ef4444; }

.task-menu {
  background: none;
  border: none;
  color: var(--color-text-muted);
  padding: 0.25rem;
  border-radius: 0.25rem;
  opacity: 0;
  transition: all 0.2s ease;
}

.task-card:hover .task-menu {
  opacity: 1;
}

.task-menu:hover {
  background: rgba(239, 68, 68, 0.15);
  color: var(--color-danger);
}

.task-card h4 {
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.375rem;
}

.task-desc {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  line-height: 1.5;
  margin-bottom: 0.75rem;
}

.task-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.status-select {
  font-size: 0.6875rem;
  padding: 0.25rem 0.5rem;
  background: var(--color-surface-light);
  border: 1px solid var(--color-surface-lighter);
  border-radius: 0.375rem;
  color: var(--color-text-muted);
  outline: none;
  cursor: pointer;
}

.status-select:focus {
  border-color: var(--color-primary);
}

.due-date {
  font-size: 0.6875rem;
  color: var(--color-text-muted);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease;
}

.modal {
  width: 100%;
  max-width: 520px;
  background: var(--color-surface-light);
  border: 1px solid var(--color-surface-lighter);
  border-radius: 1rem;
  padding: 2rem;
  animation: slideUp 0.3s ease;
}

.modal h2 {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}

.modal .form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-bottom: 1.25rem;
}

.modal .form-group label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.modal .form-group input,
.modal .form-group textarea,
.modal .form-group select {
  padding: 0.625rem 0.875rem;
  background: var(--color-surface);
  border: 1px solid var(--color-surface-lighter);
  border-radius: 0.5rem;
  color: var(--color-text);
  font-size: 0.875rem;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s ease;
}

.modal .form-group input:focus,
.modal .form-group textarea:focus,
.modal .form-group select:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
</style>
