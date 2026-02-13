import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/services/api';
import type { Task, CreateTaskDto, UpdateTaskDto } from '@/types';

export const useTaskStore = defineStore('tasks', () => {
    const tasks = ref<Task[]>([]);
    const loading = ref(false);

    async function fetchTasksByProject(projectId: string) {
        loading.value = true;
        try {
            const { data } = await api.get<Task[]>(`/tasks?projectId=${projectId}`);
            tasks.value = data;
        } finally {
            loading.value = false;
        }
    }

    async function createTask(dto: CreateTaskDto) {
        const { data } = await api.post<Task>('/tasks', dto);
        tasks.value.push(data);
        return data;
    }

    async function updateTask(id: string, dto: UpdateTaskDto) {
        const { data } = await api.patch<Task>(`/tasks/${id}`, dto);
        const index = tasks.value.findIndex((t) => t.id === id);
        if (index !== -1) tasks.value[index] = data;
        return data;
    }

    async function deleteTask(id: string) {
        await api.delete(`/tasks/${id}`);
        tasks.value = tasks.value.filter((t) => t.id !== id);
    }

    return { tasks, loading, fetchTasksByProject, createTask, updateTask, deleteTask };
});
