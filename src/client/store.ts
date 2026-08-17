// ============================================================
// Landing Page Builder - Centralized State Management
// ============================================================

import type { User, Project, ProjectContent, EditorState, HistoryEntry, AppState } from '../shared/types.js';

export type Subscriber = (state: AppState) => void;
export type PartialState = Partial<AppState>;

const MAX_HISTORY = 50;

const initialEditorState: EditorState = {
  selectedSection: null,
  selectedElement: null,
  previewWidth: 'desktop',
  isDragging: false,
  dragSource: null,
  dragTarget: null,
};

const initialState: AppState = {
  currentUser: null,
  projects: [],
  currentProject: null,
  editorState: initialEditorState,
  history: [],
  historyIndex: -1,
  ui: {
    saving: false,
    loading: false,
    error: null,
    notification: null,
    sidebarOpen: true,
    propertiesOpen: true,
    modalOpen: null,
  },
};

class Store {
  private state: AppState;
  private subscribers: Map<string, Subscriber>;
  private subscriberIdCounter: number;

  constructor() {
    this.state = { ...initialState };
    this.subscribers = new Map();
    this.subscriberIdCounter = 0;
  }

  getState(): AppState {
    return this.state;
  }

  setState(partial: PartialState): void {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  subscribe(callback: Subscriber): string {
    const id = `sub_${++this.subscriberIdCounter}`;
    this.subscribers.set(id, callback);
    return id;
  }

  unsubscribe(id: string): void {
    this.subscribers.delete(id);
  }

  private notify(): void {
    this.subscribers.forEach(callback => {
      try {
        callback(this.state);
      } catch (error) {
        console.error('Store subscriber error:', error);
      }
    });
  }

  // --- Actions ---

  setUser(user: User | null): void {
    this.setState({ currentUser: user });
  }

  setProjects(projects: Project[]): void {
    this.setState({ projects });
  }

  setCurrentProject(project: Project | null): void {
    this.setState({ currentProject: project });
    if (project) {
      // Reset editor state when switching projects
      this.setState({
        editorState: { ...initialEditorState },
        history: [],
        historyIndex: -1,
      });
    }
  }

  updateProjectContent(content: ProjectContent): void {
    if (!this.state.currentProject) return;

    // Save history entry before update
    const historyEntry: HistoryEntry = {
      timestamp: Date.now(),
      action: 'content_update',
      previousState: this.state.currentProject.content,
      currentState: content,
    };

    const history = this.state.history.slice(0, this.state.historyIndex + 1);
    history.push(historyEntry);
    if (history.length > MAX_HISTORY) {
      history.shift();
    }

    this.setState({
      currentProject: {
        ...this.state.currentProject,
        content,
        updatedAt: new Date().toISOString(),
      },
      history,
      historyIndex: history.length - 1,
    });
  }

  undo(): void {
    if (this.state.historyIndex <= 0 || !this.state.currentProject) return;

    const newIndex = this.state.historyIndex - 1;
    const entry = this.state.history[newIndex];

    this.state = {
      ...this.state,
      currentProject: {
        ...this.state.currentProject,
        content: entry.currentState,
      },
      historyIndex: newIndex,
    };
    this.notify();
  }

  redo(): void {
    if (this.state.historyIndex >= this.state.history.length - 1 || !this.state.currentProject) return;

    const newIndex = this.state.historyIndex + 1;
    const entry = this.state.history[newIndex];

    this.state = {
      ...this.state,
      currentProject: {
        ...this.state.currentProject,
        content: entry.currentState,
      },
      historyIndex: newIndex,
    };
    this.notify();
  }

  setEditorState(partial: Partial<EditorState>): void {
    this.setState({
      editorState: { ...this.state.editorState, ...partial },
    });
  }

  setUI(partial: Partial<AppState['ui']>): void {
    this.setState({
      ui: { ...this.state.ui, ...partial },
    });
  }

  showNotification(message: string, duration: number = 3000): void {
    this.setUI({ notification: message });
    setTimeout(() => {
      this.setUI({ notification: null });
    }, duration);
  }

  showError(message: string): void {
    this.setUI({ error: message });
    setTimeout(() => {
      this.setUI({ error: null });
    }, 5000);
  }
}

// Singleton store instance
export const store = new Store();
export default store;
