<template>
  <div class="dashboard">
    <header class="page-header">
      <div>
        <h1>Dashboard</h1>
        <p class="page-subtitle">Manage your projects and tasks</p>
      </div>
      <button class="btn-primary" @click="showCreateModal = true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        New Project
      </button>
    </header>

    <div v-if="projectStore.loading" class="loading-state">
      <div class="spinner-lg"></div>
      <p>Loading projects...</p>
    </div>

    <div v-else-if="projectStore.projects.length === 0" class="empty-state">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="empty-icon">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
      <h3>No projects yet</h3>
      <p>Create your first project to start managing tasks</p>
      <button class="btn-primary" @click="showCreateModal = true">Create Project</button>
    </div>

    <div v-else class="projects-grid">
      <RouterLink
        v-for="project in projectStore.projects"
        :key="project.id"
        :to="`/projects/${project.id}`"
        class="project-card"
      >
        <div class="project-color" :style="{ background: project.color }"></div>
        <div class="project-info">
          <h3>{{ project.name }}</h3>
          <p>{{ project.description }}</p>
        </div>
        <div class="project-meta">
          <span class="task-count">{{ project._count?.tasks ?? 0 }} tasks</span>
        </div>
      </RouterLink>
    </div>

    <!-- Create Project Modal -->
    <Teleport to="body">
      <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
        <div class="modal">
          <h2>Create New Project</h2>
          <form @submit.prevent="handleCreateProject">
            <div class="form-group">
              <label for="project-name">Project Name</label>
              <input id="project-name" v-model="newProject.name" type="text" placeholder="My Awesome Project" required />
            </div>
            <div class="form-group">
              <label for="project-desc">Description</label>
              <textarea id="project-desc" v-model="newProject.description" placeholder="A brief description..." rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Color</label>
              <div class="color-picker">
                <button
                  v-for="color in colors"
                  :key="color"
                  type="button"
                  class="color-swatch"
                  :class="{ 'color-swatch--active': newProject.color === color }"
                  :style="{ background: color }"
                  @click="newProject.color = color"
                ></button>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" @click="showCreateModal = false">Cancel</button>
              <button type="submit" class="btn-primary">Create</button>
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

const projectStore = useProjectStore();
const showCreateModal = ref(false);

const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'];

const newProject = reactive({
  name: '',
  description: '',
  color: '#6366f1',
});

onMounted(() => {
  projectStore.fetchProjects();
});

async function handleCreateProject() {
  await projectStore.createProject({ ...newProject });
  showCreateModal.value = false;
  newProject.name = '';
  newProject.description = '';
  newProject.color = '#6366f1';
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.75rem;
  font-weight: 700;
}

.page-subtitle {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-top: 0.25rem;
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

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.25rem;
}

.project-card {
  background: var(--color-surface-light);
  border: 1px solid var(--color-surface-lighter);
  border-radius: var(--radius);
  padding: 1.5rem;
  transition: all 0.25s ease;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-decoration: none;
  color: inherit;
}

.project-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
  box-shadow: 0 8px 25px rgba(99, 102, 241, 0.15);
}

.project-color {
  width: 40px;
  height: 6px;
  border-radius: 3px;
}

.project-info h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.375rem;
}

.project-info p {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.project-meta {
  display: flex;
  align-items: center;
}

.task-count {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  background: var(--color-surface);
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  gap: 1rem;
}

.empty-icon {
  color: var(--color-surface-lighter);
}

.empty-state h3 {
  font-size: 1.25rem;
  font-weight: 600;
}

.empty-state p {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

.spinner-lg {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-surface-lighter);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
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
  max-width: 480px;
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
.modal .form-group textarea {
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
.modal .form-group textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}

.color-picker {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.color-swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.color-swatch:hover {
  transform: scale(1.15);
}

.color-swatch--active {
  border-color: white;
  box-shadow: 0 0 0 2px var(--color-primary);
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
