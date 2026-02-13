import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/services/api';
import type { Project, CreateProjectDto } from '@/types';

export const useProjectStore = defineStore('projects', () => {
    const projects = ref<Project[]>([]);
    const currentProject = ref<Project | null>(null);
    const loading = ref(false);

    async function fetchProjects() {
        loading.value = true;
        try {
            const { data } = await api.get<Project[]>('/projects');
            projects.value = data;
        } finally {
            loading.value = false;
        }
    }

    async function fetchProject(id: string) {
        loading.value = true;
        try {
            const { data } = await api.get<Project>(`/projects/${id}`);
            currentProject.value = data;
        } finally {
            loading.value = false;
        }
    }

    async function createProject(dto: CreateProjectDto) {
        const { data } = await api.post<Project>('/projects', dto);
        projects.value.push(data);
        return data;
    }

    async function deleteProject(id: string) {
        await api.delete(`/projects/${id}`);
        projects.value = projects.value.filter((p) => p.id !== id);
    }

    return { projects, currentProject, loading, fetchProjects, fetchProject, createProject, deleteProject };
});
