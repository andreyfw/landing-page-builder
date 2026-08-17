// ============================================================
// Landing Page Builder - Data Persistence Service
// ============================================================

import type { Project, ProjectContent } from '../../shared/types.js';
import { getToken } from './auth.js';
import { store } from '../store.js';

const API_BASE = '';

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function listProjects(): Promise<Project[]> {
  try {
    const response = await fetch(`${API_BASE}/api/projects`, {
      headers: getHeaders(),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to list projects');
    }

    const projects = result.data as Project[];
    store.setProjects(projects);
    return projects;
  } catch (error) {
    // Fallback to localStorage
    const stored = localStorage.getItem('lpb_projects');
    const projects = stored ? JSON.parse(stored) as Project[] : [];
    store.setProjects(projects);
    return projects;
  }
}

export async function loadProject(id: string): Promise<Project | null> {
  try {
    const response = await fetch(`${API_BASE}/api/projects/${id}`, {
      headers: getHeaders(),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to load project');
    }

    const project = result.data as Project;
    store.setCurrentProject(project);
    return project;
  } catch (error) {
    // Fallback to localStorage
    const stored = localStorage.getItem('lpb_projects');
    const projects = stored ? JSON.parse(stored) as Project[] : [];
    const project = projects.find((p: Project) => p.id === id) || null;
    if (project) store.setCurrentProject(project);
    return project;
  }
}

export async function saveProject(project: Project): Promise<Project> {
  store.setUI({ saving: true });

  try {
    const response = await fetch(`${API_BASE}/api/projects/${project.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(project),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to save project');
    }

    const saved = result.data as Project;
    store.setCurrentProject(saved);
    store.setUI({ saving: false });
    store.showNotification('Project saved');
    return saved;
  } catch (error) {
    // Fallback: save to localStorage
    const stored = localStorage.getItem('lpb_projects');
    const projects = stored ? JSON.parse(stored) as Project[] : [];
    const index = projects.findIndex((p: Project) => p.id === project.id);
    if (index >= 0) {
      projects[index] = project;
    } else {
      projects.push(project);
    }
    localStorage.setItem('lpb_projects', JSON.stringify(projects));
    store.setUI({ saving: false });
    return project;
  }
}

export async function createProject(name: string, content?: ProjectContent): Promise<Project> {
  try {
    const response = await fetch(`${API_BASE}/api/projects`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, content }),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to create project');
    }

    return result.data as Project;
  } catch (error) {
    // Fallback to localStorage
    const project: Project = {
      id: crypto.randomUUID(),
      userId: 'local',
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      content: content || { sections: [], sectionOrder: [] },
      published: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const stored = localStorage.getItem('lpb_projects');
    const projects = stored ? JSON.parse(stored) as Project[] : [];
    projects.push(project);
    localStorage.setItem('lpb_projects', JSON.stringify(projects));
    return project;
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/projects/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete project');
    }
  } catch {
    // Fallback: remove from localStorage
    const stored = localStorage.getItem('lpb_projects');
    const projects = stored ? JSON.parse(stored) as Project[] : [];
    const filtered = projects.filter((p: Project) => p.id !== id);
    localStorage.setItem('lpb_projects', JSON.stringify(filtered));
  }

  // Update store
  const currentProjects = store.getState().projects.filter(p => p.id !== id);
  store.setProjects(currentProjects);

  if (store.getState().currentProject?.id === id) {
    store.setCurrentProject(null);
  }
}

export async function duplicateProject(id: string): Promise<Project | null> {
  try {
    const response = await fetch(`${API_BASE}/api/projects/${id}/duplicate`, {
      method: 'POST',
      headers: getHeaders(),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to duplicate project');
    }

    const newProject = result.data as Project;
    await listProjects(); // Refresh list
    return newProject;
  } catch {
    return null;
  }
}

export async function publishProject(id: string): Promise<Project | null> {
  try {
    const response = await fetch(`${API_BASE}/api/projects/${id}/publish`, {
      method: 'POST',
      headers: getHeaders(),
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to publish project');
    }

    const published = result.data as Project;
    store.setCurrentProject(published);
    store.showNotification('Project published!');
    return published;
  } catch {
    store.showError('Failed to publish project');
    return null;
  }
}
