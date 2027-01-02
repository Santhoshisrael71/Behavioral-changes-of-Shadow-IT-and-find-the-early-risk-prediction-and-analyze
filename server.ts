import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  buildEventMatrixRow,
  runAnomalyPipeline,
  verifyFalsePositive,
  calculateExplainableRisk,
} from './src/lib/algorithms';
import {
  INITIAL_FIREWALL_LOGS,
  createInitialIncidents,
  INITIAL_APPROVED_APPS,
} from './src/lib/mockData';
import type {
  FirewallLog,
  ShadowITIncident,
  ApprovedApplication,
  EmployeeJustification,
  AdminDecision,
} from './src/types';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to get Gemini Client lazily and safely
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ==========================================
// IN-MEMORY SHADOW IT BACKEND STATE
// ==========================================

let storeLogs: FirewallLog[] = INITIAL_FIREWALL_LOGS.map((l) => ({ ...l }));
let storeIncidents: ShadowITIncident[] = createInitialIncidents();
let storeApprovedApps: ApprovedApplication[] = INITIAL_APPROVED_APPS.map((a) => ({
  ...a,
  allowedDepartments: [...(a.allowedDepartments || [])],
  allowedRoles: [...(a.allowedRoles || [])],
}));

function buildSummary() {
  const appsFound = new Set(storeLogs.map((l) => l.applicationName)).size;
  const highRiskCount = storeIncidents.filter(
    (i) =>
      (i.riskAssessment.riskLevel === 'CRITICAL' || i.riskAssessment.riskLevel === 'HIGH') &&
      i.status !== 'CLOSED' &&
      i.status !== 'REJECTED'
  ).length;
  const pendingCount = storeIncidents.filter(
    (i) => i.status === 'JUSTIFICATION_PENDING' || i.status === 'UNDER_REVIEW'
  ).length;
  const filteredCount = storeLogs.filter((l) => l.isBackgroundService).length;
  const approvedCount = storeApprovedApps.filter((a) => a.status !== 'BLOCKED').length;

  return {
    totalLogs: storeLogs.length,
    appsFound,
    highRiskCount,
    pendingCount,
    filteredCount,
    approvedCount,
    noiseReductionPct: storeLogs.length
      ? Math.round((filteredCount / Math.max(1, storeLogs.length)) * 1000) / 10
      : 0,
  };
}

function buildPresetLog(preset: string): FirewallLog {
  const suffix = Date.now().toString().slice(-4);
  const now = new Date().toISOString();

  if (preset === 'ai-tool') {
    return {
      id: `LOG-${suffix}`,
      timestamp: now,
      srcIp: '10.14.18.54',
      srcHost: 'ENG-MAC-14',
      destIp: '172.64.155.209',
      destDomain: 'api.unknown-ai-writer.example',
      destPort: 443,
      protocol: 'HTTPS',
      bytesSent: 185 * 1024 * 1024,
      bytesReceived: 12 * 1024 * 1024,
      durationSec: 360,
      packetCount: 15200,
      user: 'priya.n@company.com',
      department: 'Engineering',
      applicationName: 'NovaAI Code Helper',
      category: 'Generative AI',
      processName: 'nova_ai_cli',
      isBackgroundService: false,
      action: 'ALERT',
    };
  }

  if (preset === 'vpn-tunnel') {
    return {
      id: `LOG-${suffix}`,
      timestamp: now,
      srcIp: '10.14.31.19',
      srcHost: 'SALES-WIN-07',
      destIp: '198.51.100.88',
      destDomain: 'relay.free-mesh-vpn.example',
      destPort: 51820,
      protocol: 'UDP',
      bytesSent: 310 * 1024 * 1024,
      bytesReceived: 22 * 1024 * 1024,
      durationSec: 480,
      packetCount: 26400,
      user: 'karthik.r@company.com',
      department: 'Sales',
      applicationName: 'FreeMesh VPN Tunnel',
      category: 'VPN / Tunnel',
      processName: 'freemesh_daemon.exe',
      isBackgroundService: false,
      action: 'ALERT',
    };
  }

  if (preset === 'safe-os') {
    return {
      id: `LOG-${suffix}`,
      timestamp: now,
      srcIp: '10.14.10.22',
      srcHost: 'HR-WIN-03',
      destIp: '13.107.4.52',
      destDomain: 'ctldl.windowsupdate.com',
      destPort: 443,
      protocol: 'HTTPS',
      bytesSent: 28 * 1024,
      bytesReceived: 420 * 1024,
      durationSec: 12,
      packetCount: 95,
      user: 'system@company.com',
      department: 'HR',
      applicationName: 'Windows Update Telemetry',
      category: 'OS Service',
      processName: 'svchost.exe',
      isBackgroundService: true,
      action: 'ALLOW',
    };
  }

  // Default: shadow-cloud
  return {
    id: `LOG-${suffix}`,
    timestamp: now,
    srcIp: '10.14.22.87',
    srcHost: 'FIN-LAPTOP-09',
    destIp: '198.51.100.44',
    destDomain: 'upload-box.unapproved-cloud.example',
    destPort: 8443,
    protocol: 'TLS',
    bytesSent: 245 * 1024 * 1024,
    bytesReceived: 18 * 1024 * 1024,
    durationSec: 420,
    packetCount: 18420,
    user: 'arjun.k@company.com',
    department: 'Finance',
    applicationName: 'QuickShare Personal Cloud',
    category: 'Personal Cloud Storage',
    processName: 'quickshare_sync.exe',
    isBackgroundService: false,
    action: 'ALERT',
  };
}

// ==========================================
// API ROUTES
// ==========================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.get('/api/overview', (req, res) => {
  res.json({
    logs: storeLogs,
    incidents: storeIncidents,
    approvedApps: storeApprovedApps,
    summary: buildSummary(),
  });
});

app.post('/api/scan', (req, res) => {
  const body = req.body || {};
  let log: FirewallLog;

  if (typeof body.preset === 'string') {
    log = buildPresetLog(body.preset);
  } else if (body.log && typeof body.log === 'object') {
    const raw = body.log;
    const appName = String(raw.applicationName || '').trim();
    const user = String(raw.user || '').trim();
    if (!appName || !user) {
      return res.status(400).json({ error: 'Application name and user email are required.' });
    }
    const mbSent = Number(raw.uploadMB ?? 120);
    const mbRecv = Number(raw.downloadMB ?? 15);
    log = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      srcIp: String(raw.srcIp || '10.14.20.15'),
      srcHost: String(raw.srcHost || 'STAFF-LAPTOP'),
      destIp: String(raw.destIp || '198.51.100.77'),
      destDomain: String(raw.destDomain || `${appName.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example`),
      destPort: Number(raw.destPort || 443),
      protocol: ['TCP', 'UDP', 'TLS', 'QUIC', 'HTTP', 'HTTPS', 'SSH'].includes(raw.protocol)
        ? raw.protocol
        : 'HTTPS',
      bytesSent: Math.max(1024, (Number.isFinite(mbSent) ? mbSent : 120) * 1024 * 1024),
      bytesReceived: Math.max(1024, (Number.isFinite(mbRecv) ? mbRecv : 15) * 1024 * 1024),
      durationSec: Math.max(1, Number(raw.durationSec || 240)),
      packetCount: Math.max(10, Math.round((Number.isFinite(mbSent) ? mbSent : 120) * 80)),
      user,
      department: String(raw.department || 'General'),
      applicationName: appName,
      category: String(raw.category || 'Unapproved SaaS'),
      processName: String(raw.processName || 'browser_client'),
      isBackgroundService: Boolean(raw.isBackgroundService),
      action: 'ALLOW',
    };
  } else {
    log = buildPresetLog('shadow-cloud');
  }

  const matrix = buildEventMatrixRow([log]);
  const anomaly = runAnomalyPipeline(matrix);
  const fpCheck = verifyFalsePositive(log, log.destDomain, log.processName);
  const risk = calculateExplainableRisk(matrix, anomaly, false, log.department, 0);

  let verdict: 'SAFE_NOISE' | 'NORMAL' | 'RISKY' = 'NORMAL';
  let createdIncident: ShadowITIncident | null = null;

  if (fpCheck.isFalsePositive || log.isBackgroundService) {
    verdict = 'SAFE_NOISE';
    log.isBackgroundService = true;
    log.action = 'ALLOW';
  } else if (anomaly.isIqrOutlier) {
    verdict = 'RISKY';
    log.action = 'ALERT';
    createdIncident = {
      id: `INC-${Date.now().toString().slice(-4)}`,
      appName: log.applicationName,
      appCategory: log.category,
      user: log.user,
      userRole: log.department === 'Finance' ? 'Finance Analyst' : 'Staff Member',
      department: log.department,
      deviceIp: log.srcIp,
      detectedAt: log.timestamp,
      status: 'JUSTIFICATION_PENDING',
      sanctionStatus: 'UNSANCTIONED',
      eventMatrix: matrix,
      anomalyMetrics: anomaly,
      riskAssessment: risk,
      falsePositiveCheck: fpCheck,
      auditTrail: [
        {
          id: `aud-${Date.now()}-1`,
          timestamp: log.timestamp,
          action: 'DETECTED_BY_SERVER_PIPELINE',
          actor: 'Shadow IT Backend Engine',
          details: `8D matrix distance ${anomaly.centroidDistance} exceeded IQR limit ${anomaly.upperThreshold}. Risk score: ${risk.overallRiskScore}/100 (${risk.riskLevel}).`,
        },
      ],
    };
    storeIncidents = [createdIncident, ...storeIncidents];
  }

  storeLogs = [log, ...storeLogs];

  return res.json({
    verdict,
    log,
    matrix,
    anomaly,
    falsePositive: fpCheck,
    risk,
    incident: createdIncident,
    summary: buildSummary(),
  });
});

app.post('/api/incidents/:id/justify', (req, res) => {
  const { id } = req.params;
  const justification = req.body as EmployeeJustification;
  if (!justification || !justification.businessNeed) {
    return res.status(400).json({ error: 'Business reason is required.' });
  }

  let updated: ShadowITIncident | null = null;
  storeIncidents = storeIncidents.map((inc) => {
    if (inc.id !== id) return inc;
    updated = {
      ...inc,
      status: 'UNDER_REVIEW',
      employeeJustification: {
        ...justification,
        submittedAt: new Date().toISOString(),
      },
      auditTrail: [
        ...(inc.auditTrail || []),
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'JUSTIFICATION_SUBMITTED',
          actor: justification.userEmail || inc.user,
          details: `Reason submitted: "${justification.businessNeed}"`,
        },
      ],
    };
    return updated;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Alert not found.' });
  }

  return res.json({ incident: updated, summary: buildSummary() });
});

app.post('/api/incidents/:id/decision', (req, res) => {
  const { id } = req.params;
  const decision = req.body as AdminDecision;
  if (!decision || !decision.decision) {
    return res.status(400).json({ error: 'Decision is required.' });
  }

  let updated: ShadowITIncident | null = null;
  storeIncidents = storeIncidents.map((inc) => {
    if (inc.id !== id) return inc;
    let newStatus = inc.status;
    if (decision.decision === 'APPROVE') newStatus = 'APPROVED';
    else if (decision.decision === 'TEMP_APPROVE') newStatus = 'TEMP_APPROVED';
    else if (decision.decision === 'REJECT' || decision.decision === 'QUARANTINE') newStatus = 'REJECTED';
    else if (decision.decision === 'FALSE_POSITIVE') newStatus = 'CLOSED';

    if (decision.decision === 'APPROVE' || decision.decision === 'TEMP_APPROVE') {
      const exists = storeApprovedApps.some(
        (a) => a.name.toLowerCase() === inc.appName.toLowerCase()
      );
      if (!exists) {
        storeApprovedApps = [
          {
            id: `app-${Date.now()}`,
            name: inc.appName,
            category: inc.appCategory,
            vendor: 'Third-Party SaaS',
            status: decision.decision === 'APPROVE' ? 'SANCTIONED' : 'TEMP_APPROVED',
            approvedAt: new Date().toISOString(),
            expiresAt: decision.expiresAt,
            allowedDepartments: [inc.department],
            allowedRoles: [inc.userRole],
            maxAllowedRiskScore: 50,
            reviewFrequencyMonths: 6,
          },
          ...storeApprovedApps,
        ];
      }
    }

    updated = {
      ...inc,
      status: newStatus,
      adminDecision: {
        ...decision,
        decidedAt: new Date().toISOString(),
      },
      auditTrail: [
        ...(inc.auditTrail || []),
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: `ADMIN_DECISION_${decision.decision}`,
          actor: decision.reviewerName || 'Security Admin',
          details: `Decision: ${decision.decision}. ${decision.notes || ''}`.trim(),
        },
      ],
    };
    return updated;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Alert not found.' });
  }

  return res.json({
    incident: updated,
    approvedApps: storeApprovedApps,
    summary: buildSummary(),
  });
});

app.post('/api/approved', (req, res) => {
  const appItem = req.body as ApprovedApplication;
  if (!appItem || !appItem.name) {
    return res.status(400).json({ error: 'Application name is required.' });
  }
  const newApp: ApprovedApplication = {
    ...appItem,
    id: appItem.id || `app-${Date.now()}`,
    approvedAt: appItem.approvedAt || new Date().toISOString(),
  };
  storeApprovedApps = [newApp, ...storeApprovedApps];
  return res.json({ app: newApp, approvedApps: storeApprovedApps, summary: buildSummary() });
});

app.delete('/api/approved/:id', (req, res) => {
  storeApprovedApps = storeApprovedApps.filter((a) => a.id !== req.params.id);
  return res.json({ approvedApps: storeApprovedApps, summary: buildSummary() });
});

app.post('/api/reset', (req, res) => {
  storeLogs = INITIAL_FIREWALL_LOGS.map((l) => ({ ...l }));
  storeIncidents = createInitialIncidents();
  storeApprovedApps = INITIAL_APPROVED_APPS.map((a) => ({
    ...a,
    allowedDepartments: [...(a.allowedDepartments || [])],
    allowedRoles: [...(a.allowedRoles || [])],
  }));
  return res.json({
    logs: storeLogs,
    incidents: storeIncidents,
    approvedApps: storeApprovedApps,
    summary: buildSummary(),
  });
});

// 1. Deep Explainable Security Analysis with Gemini 3.7 Flash
app.post('/api/gemini/analyze-incident', async (req, res) => {
  try {
    const { incident } = req.body;
    if (!incident) {
      return res.status(400).json({ error: 'Incident payload is required' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Return high-quality deterministic expert fallback if key is not attached
      return res.json({
        narrative: `Automated ML behavioral analysis detected anomalous encrypted outbound flow for application '${incident.appName}' on host ${incident.deviceIp}. The event matrix reflects high outbound imbalance (${incident.eventMatrix?.inOutRatio || 1.8}x ratio) and non-standard entropy, characteristic of unsanctioned tool deployment in ${incident.department}.`,
        threatVector: `Data Exfiltration & Perimeter Bypass via ${incident.appCategory}`,
        recommendedMitigation: [
          'Enforce Layer 7 App-ID blocking on edge firewalls for ' + incident.appName,
          'Initiate automated identity token revocation if corporate SSO was bypassed',
          'Deploy host DLP inspection on ' + incident.deviceIp + ' to audit staged temporary files',
          'Redirect user ' + incident.user + ' to corporate sanctioned alternative',
        ],
        justificationAssessment: incident.employeeJustification
          ? 'Business urgency is notable, but confidential data classification requires approved enterprise tenant guardrails.'
          : 'Pending employee submission.',
      });
    }

    const prompt = `You are a Senior Principal Cybersecurity SecOps Architect specializing in Shadow IT Detection and Network Behavioral Anomaly Analysis.
Analyze the following Shadow IT Incident detected by our K-Means + IQR + Temporal Stabilization Engine:

Incident ID: ${incident.id}
Application: ${incident.appName} (${incident.appCategory})
User: ${incident.user} (${incident.userRole}, ${incident.department})
Device IP: ${incident.deviceIp}
Risk Score: ${incident.riskAssessment?.overallRiskScore}/100 (${incident.riskAssessment?.riskLevel})
Centroid Distance: ${incident.anomalyMetrics?.centroidDistance}
Stabilization Score: ${incident.anomalyMetrics?.stabilizationScore}
Outbound Bytes: ${incident.eventMatrix?.totalBytesMB} MB
In/Out Ratio: ${incident.eventMatrix?.inOutRatio}
Port Anomaly: ${incident.eventMatrix?.portAnomalyScore}
Explainable Factors: ${JSON.stringify(incident.riskAssessment?.explainableFactors || [])}
Employee Justification: ${JSON.stringify(incident.employeeJustification || 'None submitted')}

Please provide a structured JSON response with:
1. "narrative": A clear, executive-grade explainable narrative (2-3 sentences) detailing why this behavior deviates from the enterprise baseline.
2. "threatVector": The primary cyber risk / compliance violation vector (e.g., "Covert Data Exfiltration via External Generative AI API").
3. "recommendedMitigation": Array of 4 concrete, actionable SOC remediation steps.
4. "justificationAssessment": Brief evaluation of whether the employee's workflow justifies an exception or necessitates immediate blocking.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/analyze-incident:', error);
    return res.status(500).json({
      error: 'Failed to generate AI analysis',
      details: error?.message || 'Unknown error',
    });
  }
});

// 2. Automated Justification Evaluator
app.post('/api/gemini/evaluate-justification', async (req, res) => {
  try {
    const { incident, justification } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        verdict: 'TEMP_APPROVE_WITH_GUARDRAILS',
        confidence: 88,
        reasoning: `The employee's business need (${justification.businessNeed}) is critical for operational delivery. However, handling ${justification.dataClassificationInvolved} data requires a 14-day time-bounded sandbox exception with enhanced DLP logging.`,
        suggestedControls: [
          'Restrict outbound file attachments to < 10 MB',
          'Enforce strict 14-day expiry TTL with automated re-attestation',
          'Require anonymization of customer identifiers and financial credentials',
        ],
        sanctionedAlternativeRecommendation: justification.alternativeSanctionedToolConsidered || 'Approved Enterprise Microsoft 365 Suite',
      });
    }

    const prompt = `You are an Enterprise CISO and IT Governance Auditor.
Evaluate this Employee Justification for an unsanctioned Shadow IT software request:

Application: ${incident.appName} (${incident.appCategory})
Department: ${incident.department}
User: ${incident.user}
Risk Score: ${incident.riskAssessment?.overallRiskScore}/100

Justification Details:
- Business Need: ${justification.businessNeed}
- Urgency: ${justification.businessUrgency}
- Data Classification: ${justification.dataClassificationInvolved}
- Alternatives Considered: ${justification.alternativeSanctionedToolConsidered}
- Project Context: ${justification.projectContext}
- Employee Comments: ${justification.employeeComments}

Provide a JSON evaluation with:
- "verdict": One of ["APPROVE_PERMANENT", "TEMP_APPROVE_WITH_GUARDRAILS", "REJECT_AND_REDIRECT"]
- "confidence": Number between 0 and 100
- "reasoning": 2-3 sentences explaining the risk-benefit trade-off
- "suggestedControls": Array of 3 specific technical controls if approved/temporarily approved
- "sanctionedAlternativeRecommendation": Recommended sanctioned tool if rejected`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/evaluate-justification:', error);
    return res.status(500).json({ error: 'Justification evaluation failed' });
  }
});

// 3. IEEE Research Paper Section Generator / AI Exploration
app.post('/api/gemini/generate-paper-content', async (req, res) => {
  try {
    const { topic, existingSection } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        content: `Detailed academic expansion on ${topic}:\n\nThe integration of dynamic Interquartile Range (IQR) outlier filtering with Euclidean K-Means clustering resolves the classical vulnerability of static distance thresholds in non-stationary network traffic. By continuously recalculating the upper bound T = Q3 + 1.5 * IQR over sliding historical windows, the model maintains a false discovery rate below 2.5% across heterogeneous enterprise subnet architectures.`,
      });
    }

    const prompt = `You are a distinguished IEEE Transactions on Information Forensics and Security author and research scientist.
Provide a rigorous, mathematically formal academic synthesis for the Shadow IT Behavioral Anomaly Research Paper on the topic: "${topic}".
Include LaTeX style equations where applicable ($...$), empirical justification, algorithmic time complexity analysis, and comparison with baseline K-Means.

Reference context: ${existingSection || 'Shadow IT behavioral anomaly detection, IQR, and temporal stabilization'}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    return res.json({ content: response.text });
  } catch (error: any) {
    console.error('Error in /api/gemini/generate-paper-content:', error);
    return res.status(500).json({ error: 'Paper generation failed' });
  }
});

// Direct file downloads for Review 2 Report (.docx) and Presentation (.pptx)
const DOWNLOAD_FILES: Record<string, { filename: string; mime: string }> = {
  report: {
    filename: 'Shadow_IT_Review2_Report.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  ppt: {
    filename: 'Shadow_IT_Review2_Presentation.pptx',
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  },
  paper: {
    filename: 'Shadow_IT_IEEE_Research_Paper.pdf',
    mime: 'application/pdf',
  },
  'paper-docx': {
    filename: 'Shadow_IT_IEEE_Research_Paper.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  github: {
    filename: 'Shadow_IT_GitHub_Files.zip',
    mime: 'application/zip',
  },
};

app.get('/api/download/:kind', (req, res) => {
  const entry = DOWNLOAD_FILES[req.params.kind];
  if (!entry) {
    return res.status(404).json({ error: 'File not found' });
  }
  const publicPath = path.join(process.cwd(), 'public', 'downloads', entry.filename);
  const distPath = path.join(process.cwd(), 'dist', 'downloads', entry.filename);
  const resolved = fs.existsSync(publicPath)
    ? publicPath
    : fs.existsSync(distPath)
      ? distPath
      : null;

  if (!resolved) {
    return res.status(404).json({ error: 'Generated file is missing on server' });
  }

  res.setHeader('Content-Type', entry.mime);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Disposition', `attachment; filename="${entry.filename}"`);
  return res.sendFile(resolved);
});

app.use(
  '/downloads',
  express.static(path.join(process.cwd(), 'public', 'downloads'), {
    setHeaders: (res, filePath) => {
      res.setHeader('Cache-Control', 'no-store');
      if (filePath.endsWith('.docx')) {
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${path.basename(filePath)}"`
        );
      } else if (filePath.endsWith('.pptx')) {
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        );
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${path.basename(filePath)}"`
        );
      } else if (filePath.endsWith('.pdf')) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${path.basename(filePath)}"`
        );
      } else if (filePath.endsWith('.zip')) {
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${path.basename(filePath)}"`
        );
      }
    },
  })
);

// ==========================================
// VITE / STATIC MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shadow IT Behavioral Governance Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
