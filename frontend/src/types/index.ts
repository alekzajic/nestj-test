export interface User {
    id: string;
    email: string;
    name: string;
    createdAt: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    color: string;
    userId: string;
    tasks?: Task[];
    _count?: { tasks: number };
    createdAt: string;
    updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    projectId: string;
    project?: Project;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface RegisterDto {
    name: string;
    email: string;
    password: string;
}

export interface CreateProjectDto {
    name: string;
    description: string;
    color: string;
}

export interface CreateTaskDto {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    projectId: string;
}

export interface UpdateTaskDto {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}
