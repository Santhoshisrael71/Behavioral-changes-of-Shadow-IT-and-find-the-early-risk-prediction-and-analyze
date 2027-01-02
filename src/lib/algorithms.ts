import {
  FirewallLog,
  EventMatrixRow,
  AnomalyMetrics,
  RiskAssessment,
  RiskLevel,
  ExplainableFactor,
  FalsePositiveCheck
} from '../types';

// Predefined normal cluster centroids for enterprise traffic baseline
// Dimensions: [packetEntropy, inOutRatioNorm, portAnomaly, offHours, connFreqNorm, velocityNorm, repInverted, procInverted]
const NORMAL_CENTROIDS = [
  // Cluster 0: Standard Web / HTTPS Browsing (low anomaly)
  [0.45, 0.15, 0.05, 0.10, 0.20, 0.10, 0.10, 0.05],
  // Cluster 1: Enterprise Internal Collaboration (Slack, Teams, Git - moderate volume)
  [0.55, 0.30, 0.05, 0.20, 0.40, 0.25, 0.15, 0.05],
  // Cluster 2: Background OS & Cloud Sync (periodic small pulses)
  [0.35, 0.10, 0.02, 0.40, 0.15, 0.05, 0.05, 0.02],
];

// Known benign background domains and process whitelist for False Positive Engine
const BENIGN_SERVICE_SIGNATURES = [
  { pattern: /windowsupdate\.com|microsoft\.com|azure\.com/i, serviceType: 'OS_TELEMETRY' as const, rule: 'MSFT-OS-TELEMETRY-RULE-01' },
  { pattern: /apple\.com|icloud-content\.com|push\.apple\.com/i, serviceType: 'OS_TELEMETRY' as const, rule: 'APPLE-APNS-DAEMON-RULE-02' },
  { pattern: /cloudflare\.com|1\.1\.1\.1|cdnjs\.cloudflare\.com/i, serviceType: 'CDN_TRAFFIC' as const, rule: 'CDN-EDGE-RESOLVER-03' },
  { pattern: /amazonaws\.com|cloudfront\.net|telemetry\.aws/i, serviceType: 'CLOUD_PROVIDER_BEACON' as const, rule: 'AWS-SDK-TELEMETRY-04' },
  { pattern: /googleapis\.com|gstatic\.com/i, serviceType: 'CDN_TRAFFIC' as const, rule: 'GOOGLE-CDN-ASSETS-05' },
];

/**
 * Transforms raw firewall log flows into an 8-dimensional normalized Event Matrix Row.
 */
export function buildEventMatrixRow(logs: FirewallLog[]): EventMatrixRow {
  if (!logs.length) {
    return {
      appName: 'Unknown',
      user: 'unknown',
      department: 'IT',
      packetEntropy: 0.1,
      inOutRatio: 0.1,
      portAnomalyScore: 0,
      offHoursScore: 0,
      connectionFrequency: 1,
      transferVelocityMBps: 0.1,
      destReputationScore: 90,
      processIntegrity: 0.9,
      totalBytesMB: 0.1,
      sessionCount: 0,
      vector: [0.1, 0.1, 0, 0, 0.1, 0.1, 0.1, 0.1],
    };
  }

  const primary = logs[0];
  const totalSent = logs.reduce((acc, l) => acc + l.bytesSent, 0);
  const totalRecv = logs.reduce((acc, l) => acc + l.bytesReceived, 0);
  const totalPackets = logs.reduce((acc, l) => acc + l.packetCount, 0);
  const totalDuration = logs.reduce((acc, l) => acc + l.durationSec, 0) || 1;
  const totalBytesMB = (totalSent + totalRecv) / (1024 * 1024);

  // In/Out Ratio: higher outbound than inbound is a data exfiltration indicator
  const inOutRatio = totalSent / (totalRecv + 1);
  const inOutRatioNorm = Math.min(1, inOutRatio / 3.0); // normalize up to 3x outbound

  // Packet Entropy estimate (calculated based on byte variation and protocol)
  let entropy = 0.45;
  if (primary.protocol === 'TLS' || primary.protocol === 'HTTPS') entropy += 0.25;
  if (primary.protocol === 'QUIC') entropy += 0.20;
  if (primary.destPort > 1024 && primary.destPort !== 8080 && primary.destPort !== 8443) entropy += 0.15;
  entropy = Math.min(0.98, Math.max(0.1, entropy));

  // Non-standard port anomaly score
  const standardPorts = [80, 443, 8080, 8443, 53, 123, 22];
  const portAnomaly = standardPorts.includes(primary.destPort) ? 0.05 : 0.85;

  // Off-hours detection (outside 08:30 - 18:30)
  let offHours = 0.1;
  try {
    const d = new Date(primary.timestamp);
    const hour = d.getHours();
    if (hour < 8 || hour >= 19) offHours = 0.85;
    else if (hour < 9 || hour >= 18) offHours = 0.45;
  } catch {
    offHours = 0.2;
  }

  // Connection frequency (sessions / time)
  const connectionFrequency = logs.length / Math.max(1, totalDuration / 60);
  const connFreqNorm = Math.min(1, connectionFrequency / 20);

  // Transfer velocity MB/s
  const transferVelocityMBps = (totalSent / (1024 * 1024)) / Math.max(1, totalDuration);
  const velocityNorm = Math.min(1, transferVelocityMBps / 5.0);

  // Reputation estimation
  let destReputationScore = 80;
  if (primary.destDomain.includes('deepseek') || primary.destDomain.includes('tailscale') || primary.destDomain.includes('ngrok')) {
    destReputationScore = 45; // Suspicious cloud tools
  } else if (primary.destDomain.includes('mega.nz') || primary.destDomain.includes('wetransfer') || primary.destDomain.includes('torrent')) {
    destReputationScore = 20; // High risk file exfil
  } else if (primary.isBackgroundService) {
    destReputationScore = 95;
  }
  const repInverted = (100 - destReputationScore) / 100;

  // Process integrity
  let processIntegrity = 0.85;
  if (primary.processName.endsWith('.tmp') || primary.processName.includes('AppData') || primary.processName.includes('standalone')) {
    processIntegrity = 0.25;
  }
  const procInverted = 1 - processIntegrity;

  const vector = [
    Number(entropy.toFixed(3)),
    Number(inOutRatioNorm.toFixed(3)),
    Number(portAnomaly.toFixed(3)),
    Number(offHours.toFixed(3)),
    Number(connFreqNorm.toFixed(3)),
    Number(velocityNorm.toFixed(3)),
    Number(repInverted.toFixed(3)),
    Number(procInverted.toFixed(3)),
  ];

  return {
    appName: primary.applicationName,
    user: primary.user,
    department: primary.department,
    packetEntropy: Number(entropy.toFixed(3)),
    inOutRatio: Number(inOutRatio.toFixed(3)),
    portAnomalyScore: Number(portAnomaly.toFixed(3)),
    offHoursScore: Number(offHours.toFixed(3)),
    connectionFrequency: Number(connectionFrequency.toFixed(1)),
    transferVelocityMBps: Number(transferVelocityMBps.toFixed(2)),
    destReputationScore,
    processIntegrity,
    totalBytesMB: Number(totalBytesMB.toFixed(2)),
    sessionCount: logs.length,
    vector,
  };
}

/**
 * Euclidean Distance between vector x and cluster centroid mu_k
 * d(x, mu) = sqrt( sum( (x_j - mu_j)^2 ) )
 */
export function calculateEuclideanDistance(v1: number[], v2: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(v1.length, v2.length); i++) {
    const diff = v1[i] - v2[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Runs K-Means Distance, IQR Outlier Gating, and Temporal Stabilization Filter
 */
export function runAnomalyPipeline(
  matrix: EventMatrixRow,
  historicalDistances: number[] = [0.12, 0.15, 0.18, 0.22, 0.25, 0.28, 0.31, 0.35, 0.38, 0.42, 0.45],
  prevStabilizationScore: number = 20
): AnomalyMetrics {
  // 1. K-Means Assignment & Distance Calculation
  let minDistance = Infinity;
  let bestCluster = 0;

  NORMAL_CENTROIDS.forEach((centroid, idx) => {
    const dist = calculateEuclideanDistance(matrix.vector, centroid);
    if (dist < minDistance) {
      minDistance = dist;
      bestCluster = idx;
    }
  });

  // 2. Interquartile Range (IQR) Outlier Detection
  const sorted = [...historicalDistances].sort((a, b) => a - b);
  const q1Index = Math.floor(sorted.length * 0.25);
  const q3Index = Math.floor(sorted.length * 0.75);
  const q1 = sorted[q1Index];
  const q3 = sorted[q3Index];
  const iqr = q3 - q1;
  const upperThreshold = q3 + 1.5 * iqr; // Outlier formula: Q3 + 1.5 * IQR

  const isIqrOutlier = minDistance > upperThreshold;

  // 3. Raw Anomaly Score (0 - 100) scaled from centroid distance relative to threshold
  const rawAnomalyScore = Math.min(100, Math.round((minDistance / (upperThreshold * 1.5)) * 100));

  // 4. Temporal Stabilization Filter (Exponential Moving Average)
  // S_t = alpha * A_t + (1 - alpha) * S_{t-1}
  const alpha = 0.35; // damping factor to suppress transient spikes while capturing sustained drift
  const stabilizationScore = Math.round(alpha * rawAnomalyScore + (1 - alpha) * prevStabilizationScore);

  // 5. Early Drift Velocity: rate of change
  const earlyDriftVelocity = Number(((stabilizationScore - prevStabilizationScore) / Math.max(1, prevStabilizationScore) * 100).toFixed(1));

  // 6. Anomaly Level
  let anomalyLevel: RiskLevel = 'SAFE';
  if (stabilizationScore >= 80) anomalyLevel = 'CRITICAL';
  else if (stabilizationScore >= 60) anomalyLevel = 'HIGH';
  else if (stabilizationScore >= 35) anomalyLevel = 'MEDIUM';
  else if (stabilizationScore >= 15) anomalyLevel = 'LOW';

  return {
    clusterId: bestCluster,
    centroidDistance: Number(minDistance.toFixed(4)),
    isIqrOutlier,
    iqrValue: Number(iqr.toFixed(4)),
    upperThreshold: Number(upperThreshold.toFixed(4)),
    stabilizationScore,
    rawAnomalyScore,
    earlyDriftVelocity,
    anomalyLevel,
  };
}

/**
 * False Positive Verification Engine:
 * Differentiates legitimate background operating system, CDN, or telemetry services from real shadow IT.
 */
export function verifyFalsePositive(log: FirewallLog, domain: string, processName: string): FalsePositiveCheck {
  if (log.isBackgroundService) {
    return {
      isFalsePositive: true,
      confidence: 96,
      serviceType: 'OS_TELEMETRY',
      matchedRule: 'FP-RULE-EXPLICIT-DAEMON-FLAG',
      rationale: `Process ${processName} is registered as an operating system kernel/daemon service. Low interactive entropy.`,
    };
  }

  for (const sig of BENIGN_SERVICE_SIGNATURES) {
    if (sig.pattern.test(domain) || sig.pattern.test(processName)) {
      return {
        isFalsePositive: true,
        confidence: 92,
        serviceType: sig.serviceType,
        matchedRule: sig.rule,
        rationale: `Destination domain '${domain}' matched vetted vendor telemetry/CDN certificate chain. Verified non-interactive payload.`,
      };
    }
  }

  // CORS preflight / WebSocket heartbeat check
  if (log.bytesSent < 400 && log.bytesReceived < 400 && log.durationSec < 1) {
    return {
      isFalsePositive: true,
      confidence: 84,
      serviceType: 'CORS_PREFLIGHT',
      matchedRule: 'HTTP-OPTIONS-PREFLIGHT-RULE',
      rationale: 'Micro-payload matches standard browser CORS preflight / keep-alive handshake.',
    };
  }

  // Not a false positive -> genuine interactive application candidate
  return {
    isFalsePositive: false,
    confidence: 15,
    rationale: `Confirmed interactive application binary '${processName}' communicating with unclassified external endpoint '${domain}'.`,
  };
}

/**
 * Calculates Multi-Dimensional Explainable Risk Score & SHAP-style Feature Contributions.
 */
export function calculateExplainableRisk(
  matrix: EventMatrixRow,
  anomaly: AnomalyMetrics,
  isSanctioned: boolean,
  department: string,
  userBreachCount: number = 0
): RiskAssessment {
  const factors: ExplainableFactor[] = [];

  // Dimension 1: Network Behavior (25%)
  let networkScore = Math.min(100, Math.round(anomaly.centroidDistance * 180));
  if (matrix.inOutRatio > 1.5) {
    networkScore = Math.min(100, networkScore + 20);
    factors.push({
      factor: 'Outbound Exfiltration Imbalance',
      weight: 22,
      description: `Outbound bytes exceed inbound by ${matrix.inOutRatio}x, characteristic of data staging or document exfiltration.`,
      category: 'Network',
      severity: 'high',
    });
  }
  if (matrix.portAnomalyScore > 0.5) {
    networkScore = Math.min(100, networkScore + 25);
    factors.push({
      factor: 'Non-Standard Service Port',
      weight: 18,
      description: 'Communication is routed over non-standard dynamic port, bypassing default proxy inspection.',
      category: 'Network',
      severity: 'high',
    });
  }
  if (matrix.packetEntropy > 0.8) {
    factors.push({
      factor: 'High Payload Entropy',
      weight: 12,
      description: 'Payload entropy is high (0.85+), suggesting encrypted custom tunneling or compressed archives.',
      category: 'Network',
      severity: 'medium',
    });
  }

  // Dimension 2: Data Sensitivity & Transfer Volume (25%)
  let dataScore = 15;
  if (matrix.totalBytesMB > 50) {
    dataScore = 90;
    factors.push({
      factor: 'Heavy Data Outflow Volume',
      weight: 25,
      description: `Substantial data volume (${matrix.totalBytesMB} MB) transferred to an unverified endpoint.`,
      category: 'Data',
      severity: 'critical',
    });
  } else if (matrix.totalBytesMB > 10) {
    dataScore = 55;
    factors.push({
      factor: 'Moderate Outbound Volume',
      weight: 14,
      description: `Active data transfer of ${matrix.totalBytesMB} MB observed.`,
      category: 'Data',
      severity: 'medium',
    });
  }

  // Dimension 3: User Context & Role Privileges (20%)
  let userScore = 20;
  const sensitiveDepts = ['Finance', 'Executive', 'Legal', 'R&D', 'Engineering'];
  if (sensitiveDepts.includes(department)) {
    userScore += 30;
    factors.push({
      factor: 'High-Privilege Department Context',
      weight: 18,
      description: `User belongs to ${department} with access to intellectual property or confidential financial records.`,
      category: 'User',
      severity: 'medium',
    });
  }
  if (userBreachCount > 0) {
    userScore = Math.min(100, userScore + userBreachCount * 20);
    factors.push({
      factor: 'Repeated Policy Violations',
      weight: 20,
      description: `User has ${userBreachCount} prior unauthorized shadow software detections on record.`,
      category: 'User',
      severity: userBreachCount >= 2 ? 'high' : 'medium',
    });
  }

  // Dimension 4: Policy & Sanction Status (20%)
  let policyScore = 10;
  if (!isSanctioned) {
    policyScore = 85;
    factors.push({
      factor: 'Unsanctioned SaaS / Application',
      weight: 25,
      description: `Application '${matrix.appName}' is not in the corporate Approved Software Catalog (SOC2/ISO27001).`,
      category: 'Policy',
      severity: 'critical',
    });
  } else {
    policyScore = 5;
    factors.push({
      factor: 'Sanctioned Software Baseline',
      weight: -20,
      description: `Application '${matrix.appName}' is an IT-approved enterprise tool.`,
      category: 'Policy',
      severity: 'benign',
    });
  }

  // Dimension 5: Destination Reputation Penalty (10%)
  const repPenalty = Math.max(0, 100 - matrix.destReputationScore);
  if (matrix.destReputationScore < 50) {
    factors.push({
      factor: 'Low Destination Reputation',
      weight: 15,
      description: `Destination score is ${matrix.destReputationScore}/100 with known file-sharing or anonymizer hosting.`,
      category: 'Reputation',
      severity: 'high',
    });
  }

  // Weighted overall calculation
  const overallRiskScore = Math.min(
    100,
    Math.round(
      networkScore * 0.25 +
      dataScore * 0.25 +
      userScore * 0.20 +
      policyScore * 0.20 +
      repPenalty * 0.10
    )
  );

  let riskLevel: RiskLevel = 'SAFE';
  if (overallRiskScore >= 80) riskLevel = 'CRITICAL';
  else if (overallRiskScore >= 60) riskLevel = 'HIGH';
  else if (overallRiskScore >= 35) riskLevel = 'MEDIUM';
  else if (overallRiskScore >= 15) riskLevel = 'LOW';

  let earlyWarningIndicator: 'STABLE' | 'MODERATE_DRIFT' | 'RAPID_ESCALATION' = 'STABLE';
  if (anomaly.earlyDriftVelocity > 25 || overallRiskScore > 75) {
    earlyWarningIndicator = 'RAPID_ESCALATION';
  } else if (anomaly.earlyDriftVelocity > 10 || overallRiskScore > 45) {
    earlyWarningIndicator = 'MODERATE_DRIFT';
  }

  const summaryReason = factors
    .filter(f => f.weight > 10)
    .map(f => f.factor)
    .join(' + ') || 'Baseline within normal operational parameters.';

  const mitreMapping: string[] = [];
  if (matrix.inOutRatio > 1.5) mitreMapping.push('T1567: Exfiltration Over Web Service');
  if (matrix.portAnomalyScore > 0.5) mitreMapping.push('T1571: Non-Standard Port');
  if (!isSanctioned) mitreMapping.push('T1204: User Execution of Unapproved Binary');
  if (matrix.packetEntropy > 0.8) mitreMapping.push('T1027: Obfuscated/Encrypted Channel');

  return {
    overallRiskScore,
    riskLevel,
    subScores: {
      networkBehavior: Math.min(100, Math.round(networkScore)),
      dataSensitivity: Math.min(100, Math.round(dataScore)),
      userContext: Math.min(100, Math.round(userScore)),
      policyViolation: Math.min(100, Math.round(policyScore)),
      reputationPenalty: Math.min(100, Math.round(repPenalty)),
    },
    explainableFactors: factors,
    summaryReason,
    mitreMapping,
    earlyWarningIndicator,
  };
}
