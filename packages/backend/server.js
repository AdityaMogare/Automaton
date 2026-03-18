const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Mock user data
const mockUser = {
  id: '1',
  email: 'demo@example.com',
  name: 'Demo User',
  role: 'admin',
  organizationId: 'org-1',
  avatar: undefined,
  preferences: {
    theme: 'light',
    notifications: { email: true, push: true, slack: false },
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

// In-memory stores for prototype
const workflowsStore = new Map();
const executionsStore = new Map();

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.userId || decoded.id,
      email: decoded.email,
      name: decoded.name || mockUser.name,
      organizationId: decoded.organizationId,
      role: decoded.role,
      createdAt: mockUser.createdAt,
      updatedAt: mockUser.updatedAt,
    };
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: 'Invalid token.' });
  }
}

// Default workflow settings
function defaultSettings() {
  return {
    timeout: 300000,
    retryAttempts: 3,
    retryDelay: 1000,
    parallelExecution: false,
    maxConcurrentExecutions: 10,
    notifications: {
      onStart: false,
      onSuccess: true,
      onError: true,
      onTimeout: true,
      channels: ['email'],
      recipients: [],
    },
  };
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ----- Auth routes (no auth required) -----
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === 'demo@example.com' && password === 'password') {
      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email, organizationId: mockUser.organizationId, role: mockUser.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      return res.json({ success: true, token, user: mockUser });
    }
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Login failed' });
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const token = jwt.sign(
      { userId: mockUser.id, email: mockUser.email, organizationId: mockUser.organizationId, role: mockUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ success: true, token, user: mockUser });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Registration failed' });
  }
});

app.get('/api/auth/validate', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ success: false, error: 'No token provided' });
    jwt.verify(token, JWT_SECRET);
    res.json({ success: true, user: mockUser });
  } catch (err) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
});

// ----- Workflow routes (auth required) -----
app.get('/api/workflows', authMiddleware, (req, res) => {
  try {
    const orgId = req.user.organizationId;
    const { page = 1, limit = 10, status, search } = req.query;
    let list = Array.from(workflowsStore.values()).filter((w) => w.organizationId === orgId);
    if (status) list = list.filter((w) => w.status === status);
    if (search) {
      const s = String(search).toLowerCase();
      list = list.filter((w) => (w.name && w.name.toLowerCase().includes(s)) || (w.description && w.description.toLowerCase().includes(s)));
    }
    const total = list.length;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const start = (pageNum - 1) * limitNum;
    const data = list.slice(start, start + limitNum);
    res.json({
      success: true,
      data,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch workflows' });
  }
});

app.get('/api/workflows/:id', authMiddleware, (req, res) => {
  const w = workflowsStore.get(req.params.id);
  if (!w || w.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  res.json({ success: true, data: w });
});

app.post('/api/workflows', authMiddleware, (req, res) => {
  try {
    const body = req.body || {};
    const workflow = {
      id: uuidv4(),
      name: body.name || 'New Workflow',
      description: body.description || '',
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
      nodes: body.nodes || [],
      edges: body.edges || [],
      triggers: body.triggers || [],
      settings: body.settings || defaultSettings(),
      status: body.status || 'draft',
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    workflowsStore.set(workflow.id, workflow);
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to create workflow' });
  }
});

app.put('/api/workflows/:id', authMiddleware, (req, res) => {
  const existing = workflowsStore.get(req.params.id);
  if (!existing || existing.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  const body = req.body || {};
  const updated = {
    ...existing,
    name: body.name !== undefined ? body.name : existing.name,
    description: body.description !== undefined ? body.description : existing.description,
    nodes: body.nodes !== undefined ? body.nodes : existing.nodes,
    edges: body.edges !== undefined ? body.edges : existing.edges,
    triggers: body.triggers !== undefined ? body.triggers : existing.triggers,
    settings: body.settings !== undefined ? body.settings : existing.settings,
    status: body.status !== undefined ? body.status : existing.status,
    version: existing.version + 1,
    updatedAt: new Date(),
  };
  workflowsStore.set(updated.id, updated);
  res.json({ success: true, data: updated });
});

app.delete('/api/workflows/:id', authMiddleware, (req, res) => {
  const w = workflowsStore.get(req.params.id);
  if (!w || w.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  workflowsStore.delete(req.params.id);
  res.json({ success: true, message: 'Workflow deleted successfully' });
});

// Execute workflow (simplified: create execution record and run nodes in memory)
app.post('/api/workflows/:id/execute', authMiddleware, async (req, res) => {
  try {
    const workflow = workflowsStore.get(req.params.id);
    if (!workflow || workflow.organizationId !== req.user.organizationId) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }
    if (workflow.status !== 'active') {
      return res.status(400).json({ success: false, error: 'Workflow is not active' });
    }
    const executionId = uuidv4();
    const input = req.body && req.body.input ? req.body.input : {};
    const execution = {
      id: executionId,
      workflowId: workflow.id,
      organizationId: workflow.organizationId,
      status: 'running',
      startedAt: new Date(),
      trigger: { type: 'manual', data: { userId: req.user.id } },
      input,
      output: {},
      nodeExecutions: [],
      metadata: { userAgent: 'Automaton', ipAddress: '127.0.0.1', sessionId: executionId, tags: ['manual-execution'] },
    };

    const nodeExecutions = [];
    const startNode = workflow.nodes.find((n) => n.type === 'start');
    if (startNode) {
      const context = { ...input };
      const executed = new Set();
      const queue = [startNode.id];
      while (queue.length) {
        const nid = queue.shift();
        if (executed.has(nid)) continue;
        const node = workflow.nodes.find((n) => n.id === nid);
        if (!node) continue;
        const ne = {
          id: uuidv4(),
          nodeId: node.id,
          status: 'completed',
          startedAt: new Date(),
          completedAt: new Date(),
          duration: 50,
          input: { ...context },
          output: { executed: true, type: node.type },
          logs: [],
        };
        nodeExecutions.push(ne);
        Object.assign(context, ne.output);
        executed.add(nid);
        workflow.edges.filter((e) => e.source === nid).forEach((e) => queue.push(e.target));
      }
      execution.output = { ...context };
    }

    execution.nodeExecutions = nodeExecutions;
    execution.status = 'completed';
    execution.completedAt = new Date();
    execution.duration = execution.completedAt.getTime() - execution.startedAt.getTime();

    let list = executionsStore.get(execution.workflowId);
    if (!Array.isArray(list)) {
      list = [];
      executionsStore.set(execution.workflowId, list);
    }
    list.push(execution);

    res.json({ success: true, data: execution });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to execute workflow' });
  }
});

app.get('/api/workflows/:id/executions', authMiddleware, (req, res) => {
  const workflow = workflowsStore.get(req.params.id);
  if (!workflow || workflow.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  const list = executionsStore.get(req.params.id);
  const executions = Array.isArray(list) ? list : [];
  const { page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const total = executions.length;
  const start = (pageNum - 1) * limitNum;
  const data = executions.slice(start, start + limitNum);
  res.json({
    success: true,
    data,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

app.get('/api/workflows/:id/analytics', authMiddleware, (req, res) => {
  const workflow = workflowsStore.get(req.params.id);
  if (!workflow || workflow.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  const list = Array.isArray(executionsStore.get(req.params.id)) ? executionsStore.get(req.params.id) : [];
  const completed = list.filter((e) => e.status === 'completed').length;
  const failed = list.filter((e) => e.status === 'failed').length;
  res.json({
    success: true,
    data: {
      workflowId: req.params.id,
      period: req.query.period || 'month',
      metrics: {
        totalExecutions: list.length,
        successfulExecutions: completed,
        failedExecutions: failed,
        averageDuration: list.length ? list.reduce((a, e) => a + (e.duration || 0), 0) / list.length : 0,
        totalErrors: failed,
      },
      trends: { executions: [], errors: [], duration: [] },
    },
  });
});

// Duplicate workflow
app.post('/api/workflows/:id/duplicate', authMiddleware, (req, res) => {
  const original = workflowsStore.get(req.params.id);
  if (!original || original.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  const workflow = {
    ...original,
    id: uuidv4(),
    name: `${original.name} (Copy)`,
    createdBy: req.user.id,
    status: 'draft',
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  workflow.nodes = (original.nodes || []).map((n) => ({ ...n, id: n.id ? uuidv4() : uuidv4() }));
  workflow.edges = (original.edges || []).map((e) => ({ ...e, id: uuidv4() }));
  workflowsStore.set(workflow.id, workflow);
  res.json({ success: true, data: workflow });
});

// Export workflow
app.get('/api/workflows/:id/export', authMiddleware, (req, res) => {
  const w = workflowsStore.get(req.params.id);
  if (!w || w.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="workflow-${req.params.id}.json"`);
  res.json({
    version: '1.0',
    exportedAt: new Date().toISOString(),
    workflow: { name: w.name, description: w.description, nodes: w.nodes, edges: w.edges, triggers: w.triggers, settings: w.settings },
  });
});

// Import workflow
app.post('/api/workflows/import', authMiddleware, (req, res) => {
  try {
    const importData = req.body || {};
    const w = (importData.workflow || importData) || {};
    const workflow = {
      id: uuidv4(),
      name: w.name || 'Imported Workflow',
      description: w.description || '',
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
      nodes: w.nodes || [],
      edges: w.edges || [],
      triggers: w.triggers || [],
      settings: w.settings || defaultSettings(),
      status: 'draft',
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    workflowsStore.set(workflow.id, workflow);
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to import workflow' });
  }
});

// AI suggestions (mock when no OpenAI key)
app.get('/api/workflows/:id/suggestions', authMiddleware, (req, res) => {
  const w = workflowsStore.get(req.params.id);
  if (!w || w.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  res.json({ success: true, data: [] });
});

app.post('/api/workflows/:id/suggestions/:suggestionId/apply', authMiddleware, (req, res) => {
  const w = workflowsStore.get(req.params.id);
  if (!w || w.organizationId !== req.user.organizationId) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }
  res.json({ success: true, data: w });
});

// ----- Automaton-Sentinel (demo) — AI observability & active guardrails -----
const sentinelTracesStore = new Map();

function buildSentinelDemoTraces() {
  const t1 = {
    id: 'sentinel-trace-research-agent',
    title: 'Research agent · Q3 revenue',
    subtitle: 'OpenAI GPT-4o · session via interceptor',
    model: 'gpt-4o',
    sessionCostUsd: 0.47,
    budgetLimitUsd: 2.0,
    status: 'completed',
    startedAt: new Date(Date.now() - 180000).toISOString(),
    completedAt: new Date(Date.now() - 60000).toISOString(),
    steps: [
      {
        id: 's0',
        index: 0,
        label: 'PII Masker',
        kind: 'guard',
        health: 'success',
        latencyMs: 11,
        costUsd: 0,
        promptSnapshot: null,
        detail: 'Scanned user message — no SSN, API keys, or credit cards. Pass-through approved.',
        groundednessScore: null,
      },
      {
        id: 's1',
        index: 1,
        label: 'Planner (LLM)',
        kind: 'llm',
        health: 'warning',
        latencyMs: 3890,
        costUsd: 0.028,
        promptSnapshot:
          'System: You are a careful analyst. Plan tool use before answering.\n\nUser: Summarize Q3 revenue from our internal wiki and cite sources.',
        detail: 'High latency vs. SLO (target 2.5s). Cost Warden: OK (< $2/session).',
        groundednessScore: null,
      },
      {
        id: 's2',
        index: 2,
        label: 'Tool: Wiki search',
        kind: 'tool',
        health: 'success',
        latencyMs: 340,
        costUsd: 0,
        promptSnapshot: null,
        detail: 'Query: "Q3 2024 revenue" → 4 chunks retrieved (Finance space).',
        groundednessScore: null,
      },
      {
        id: 's3',
        index: 3,
        label: 'Tool: CRM lookup',
        kind: 'tool',
        health: 'success',
        latencyMs: 890,
        costUsd: 0,
        promptSnapshot: null,
        detail: 'Account rollup verified against wiki figures.',
        groundednessScore: null,
      },
      {
        id: 's4',
        index: 4,
        label: 'Generator (LLM)',
        kind: 'llm',
        health: 'success',
        latencyMs: 2100,
        costUsd: 0.019,
        promptSnapshot:
          'Context: [4 wiki chunks + CRM summary]\n\nTask: Write a 3-sentence answer with inline citations.',
        detail: 'Response generated with citation markers.',
        groundednessScore: 0.91,
      },
      {
        id: 's5',
        index: 5,
        label: 'Fact-Checker',
        kind: 'worker',
        health: 'success',
        latencyMs: 620,
        costUsd: 0.004,
        promptSnapshot: null,
        detail: 'Groundedness 0.91 — claims align with retrieved docs. No policy flags.',
        groundednessScore: 0.91,
      },
      {
        id: 's6',
        index: 6,
        label: 'Code fix loop',
        kind: 'llm',
        health: 'warning',
        latencyMs: 4500,
        costUsd: 0.032,
        promptSnapshot:
          'Previous attempt failed pytest (test_margin_calc). Error:\nAssertionError: expected 0.42 got 0.41\n\nFix the function and return only code.',
        detail: 'First generation failed tests → Automaton injected error into retry prompt (self-heal).',
        groundednessScore: null,
      },
    ],
    edges: [
      { id: 'e01', source: 's0', target: 's1' },
      { id: 'e12', source: 's1', target: 's2' },
      { id: 'e23', source: 's2', target: 's3' },
      { id: 'e34', source: 's3', target: 's4' },
      { id: 'e45', source: 's4', target: 's5' },
      { id: 'e56', source: 's5', target: 's6' },
    ],
    selfHealing: [
      {
        stepId: 's6',
        type: 'auto_retry',
        message: 'Unit test node failed → workflow re-invoked LLM with traceback and “please fix” prompt.',
      },
      {
        stepId: 's1',
        type: 'model_fallback',
        message: 'Next request in this session would route to Llama-3 8B (local) if p95 latency > 3s again.',
      },
    ],
    humanInLoop: null,
  };

  const t2 = {
    id: 'sentinel-trace-compliance',
    title: 'Compliance draft · high stakes',
    subtitle: 'Policy + human gate',
    model: 'gpt-4o',
    sessionCostUsd: 0.12,
    budgetLimitUsd: 2.0,
    status: 'awaiting_human',
    startedAt: new Date(Date.now() - 900000).toISOString(),
    completedAt: null,
    steps: [
      {
        id: 'c0',
        index: 0,
        label: 'PII Masker',
        kind: 'guard',
        health: 'success',
        latencyMs: 6,
        costUsd: 0,
        promptSnapshot: null,
        detail: 'Redacted employee ID from prompt before LLM.',
        groundednessScore: null,
      },
      {
        id: 'c1',
        index: 1,
        label: 'Draft (LLM)',
        kind: 'llm',
        health: 'success',
        latencyMs: 2800,
        costUsd: 0.08,
        promptSnapshot: 'Draft a customer-facing explanation of the pricing change…',
        detail: 'Draft produced.',
        groundednessScore: null,
      },
      {
        id: 'c2',
        index: 2,
        label: 'Policy scan',
        kind: 'worker',
        health: 'error',
        latencyMs: 400,
        costUsd: 0.004,
        promptSnapshot: null,
        detail: 'Flag: comparative claim without disclaimer → workflow paused for human review.',
        groundednessScore: 0.62,
      },
      {
        id: 'c3',
        index: 3,
        label: 'Slack · Approve?',
        kind: 'human',
        health: 'warning',
        latencyMs: 0,
        costUsd: 0,
        promptSnapshot: null,
        detail: 'Pending: #legal-review — button “Approve” or “Reject” will resume or terminate run.',
        groundednessScore: null,
      },
    ],
    edges: [
      { id: 'ec01', source: 'c0', target: 'c1' },
      { id: 'ec12', source: 'c1', target: 'c2' },
      { id: 'ec23', source: 'c2', target: 'c3' },
    ],
    selfHealing: [],
    humanInLoop: {
      pending: true,
      channel: '#legal-review',
      message: 'Compliance draft blocked on policy. Approve to send to customer or reject to regenerate.',
    },
  };

  [t1, t2].forEach((t) => sentinelTracesStore.set(t.id, t));
}

buildSentinelDemoTraces();

app.get('/api/sentinel/traces', authMiddleware, (req, res) => {
  const summaries = Array.from(sentinelTracesStore.values()).map((t) => ({
    id: t.id,
    title: t.title,
    subtitle: t.subtitle,
    status: t.status,
    sessionCostUsd: t.sessionCostUsd,
    budgetLimitUsd: t.budgetLimitUsd,
    stepCount: t.steps.length,
    startedAt: t.startedAt,
    model: t.model,
  }));
  res.json({ success: true, data: summaries });
});

app.get('/api/sentinel/traces/:id', authMiddleware, (req, res) => {
  const t = sentinelTracesStore.get(req.params.id);
  if (!t) return res.status(404).json({ success: false, error: 'Trace not found' });
  res.json({ success: true, data: t });
});

app.get('/api/sentinel/guardrails', authMiddleware, (req, res) => {
  res.json({
    success: true,
    data: {
      interceptor: { status: 'active', provider: 'OpenAI-compatible proxy', requestsMirrored24h: 1842 },
      workers: [
        {
          id: 'cost',
          name: 'Cost Warden',
          description: 'Kill switch when session spend exceeds budget',
          active: true,
          lastEvent: 'All sessions under $2.00 today',
          metric: '$0.47 max session (demo)',
        },
        {
          id: 'fact',
          name: 'Fact-Checker',
          description: 'Groundedness vs. retrieved context',
          active: true,
          lastEvent: 'Last run scored 0.91',
          metric: 'Avg 0.87 (24h)',
        },
        {
          id: 'pii',
          name: 'PII Masker',
          description: 'Pre-LLM redaction of secrets & identifiers',
          active: true,
          lastEvent: '1 redaction in last hour',
          metric: '42 msgs scanned',
        },
      ],
    },
  });
});

app.post('/api/sentinel/traces/:id/approve-demo', authMiddleware, (req, res) => {
  const t = sentinelTracesStore.get(req.params.id);
  if (!t || !t.humanInLoop) {
    return res.status(400).json({ success: false, error: 'No pending human step for this trace' });
  }
  const updated = {
    ...t,
    status: 'completed',
    completedAt: new Date().toISOString(),
    humanInLoop: { ...t.humanInLoop, pending: false, resolvedAt: new Date().toISOString(), resolution: 'approved' },
    steps: t.steps.map((s) =>
      s.kind === 'human'
        ? { ...s, health: 'success', detail: 'Human approved — workflow completed (demo).' }
        : s
    ),
  };
  sentinelTracesStore.set(t.id, updated);
  res.json({ success: true, data: updated });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Prototype backend running on port ${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log(`🔑 Login: demo@example.com / password`);
});
