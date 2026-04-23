import { useReducer, useCallback, useRef, useEffect } from 'react';
import type { BuildState, NuggetSpec, TaskInfo, TeachingMoment, WSEvent } from '../types';

const initialState: BuildState = {
  sessionId: null,
  phase: 'idle',
  tasks: [],
  agentOutput: '',
  teachingMoments: [],
  generatedFiles: {},
  previewUrl: null,
  error: null,
};

type Action =
  | { type: 'SESSION_CREATED'; sessionId: string }
  | { type: 'PHASE_CHANGE'; phase: BuildState['phase'] }
  | { type: 'PLAN_READY'; tasks: TaskInfo[] }
  | { type: 'TASK_STARTED'; taskId: string }
  | { type: 'TASK_COMPLETED'; taskId: string; files: string[]; summary: string }
  | { type: 'TASK_FAILED'; taskId: string; error: string }
  | { type: 'AGENT_OUTPUT'; text: string }
  | { type: 'TEACHING_MOMENT'; moment: TeachingMoment }
  | { type: 'DEPLOY_COMPLETE'; previewUrl: string; files: Record<string, string> }
  | { type: 'ERROR'; message: string }
  | { type: 'RESET' };

function reducer(state: BuildState, action: Action): BuildState {
  switch (action.type) {
    case 'SESSION_CREATED':
      return { ...state, sessionId: action.sessionId, error: null };
    case 'PHASE_CHANGE':
      return { ...state, phase: action.phase };
    case 'PLAN_READY':
      return { ...state, tasks: action.tasks };
    case 'TASK_STARTED':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: 'running' } : t
        ),
        agentOutput: '',
      };
    case 'TASK_COMPLETED':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: 'done', files: action.files } : t
        ),
      };
    case 'TASK_FAILED':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: 'failed' } : t
        ),
      };
    case 'AGENT_OUTPUT':
      return { ...state, agentOutput: state.agentOutput + action.text };
    case 'TEACHING_MOMENT':
      return { ...state, teachingMoments: [...state.teachingMoments, action.moment] };
    case 'DEPLOY_COMPLETE':
      return { ...state, previewUrl: action.previewUrl, generatedFiles: action.files };
    case 'ERROR':
      return { ...state, error: action.message };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const API = '';

export function useBuildSession() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const wsRef = useRef<WebSocket | null>(null);

  const connectWs = useCallback((sessionId: string) => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws?session=${sessionId}`);
    wsRef.current = ws;

    ws.onmessage = (e) => {
      const event: WSEvent = JSON.parse(e.data);
      switch (event.type) {
        case 'phase_change':
          dispatch({ type: 'PHASE_CHANGE', phase: event.phase as BuildState['phase'] });
          break;
        case 'plan_ready':
          dispatch({ type: 'PLAN_READY', tasks: event.tasks as TaskInfo[] });
          break;
        case 'task_started':
          dispatch({ type: 'TASK_STARTED', taskId: event.taskId as string });
          break;
        case 'task_completed':
          dispatch({
            type: 'TASK_COMPLETED',
            taskId: event.taskId as string,
            files: event.files as string[],
            summary: event.summary as string,
          });
          break;
        case 'task_failed':
          dispatch({ type: 'TASK_FAILED', taskId: event.taskId as string, error: event.error as string });
          break;
        case 'agent_output':
          dispatch({ type: 'AGENT_OUTPUT', text: event.text as string });
          break;
        case 'teaching_moment':
          dispatch({
            type: 'TEACHING_MOMENT',
            moment: {
              concept: event.concept as string,
              headline: event.headline as string,
              explanation: event.explanation as string,
              tellMeMore: event.tellMeMore as string | undefined,
            },
          });
          break;
        case 'deploy_complete':
          dispatch({
            type: 'DEPLOY_COMPLETE',
            previewUrl: event.previewUrl as string,
            files: event.files as Record<string, string>,
          });
          break;
        case 'error':
          dispatch({ type: 'ERROR', message: event.message as string });
          break;
      }
    };

    ws.onerror = () => dispatch({ type: 'ERROR', message: 'WebSocket connection error' });
  }, []);

  useEffect(() => {
    return () => { wsRef.current?.close(); };
  }, []);

  const startBuild = useCallback(async (spec: NuggetSpec) => {
    dispatch({ type: 'RESET' });

    const res = await fetch(`${API}/api/sessions`, { method: 'POST' });
    const { id } = await res.json();
    dispatch({ type: 'SESSION_CREATED', sessionId: id });

    connectWs(id);

    await new Promise(r => setTimeout(r, 300));

    await fetch(`${API}/api/sessions/${id}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(spec),
    });
  }, [connectWs]);

  const reset = useCallback(() => {
    wsRef.current?.close();
    dispatch({ type: 'RESET' });
  }, []);

  return { state, startBuild, reset };
}
