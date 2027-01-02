import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  AlertTriangle, 
  Info, 
  Sliders, 
  Sparkles,
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import { FirewallLog } from '../types';
import { verifyFalsePositive } from '../lib/algorithms';

interface FalsePositiveEngineViewProps {
  logs: FirewallLog[];
}

export const FalsePositiveEngineView: React.FC<FalsePositiveEngineViewProps> = ({ logs }) => {
  const [testDomain, setTestDomain] = useState('courier.push.apple.com');
  const [testProcess, setTestProcess] = useState('apsd');
  const [testBytesSent, setTestBytesSent] = useState(3200);
  const [testBytesRecv, setTestBytesRecv] = useState(4100);
  const [isDaemonFlag, setIsDaemonFlag] = useState(true);

  // Live test check
  const dummyLog: FirewallLog = {
    id: 'test-log',
    timestamp: new Date().toISOString(),
    srcIp: '10.240.1.1',
    srcHost: 'TEST-HOST',
    destIp: '17.248.144.11',
    destDomain: testDomain,
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: testBytesSent,
    bytesReceived: testBytesRecv,
    durationSec: 10,
    packetCount: 50,
    user: 'test.user@acme.corp',
    department: 'Engineering',
    applicationName: 'TestApp',
    category: 'Test Category',
    processName: testProcess,
    isBackgroundService: isDaemonFlag,
    action: 'ALLOW',
  };

  const testResult = verifyFalsePositive(dummyLog, testDomain, testProcess);

  const verificationRules = [
    {
      id: 'FP-RULE-01',
      name: 'OS Kernel & Telemetry Beacon Rule',
      type: 'Deterministic Whitelist',
      patterns: 'update.microsoft.com, telemetry.azure.com, svchost.exe',
      action: 'Flag as OS_TELEMETRY (Confidence 96%)',
      status: 'ACTIVE',
    },
    {
      id: 'FP-RULE-02',
      name: 'Apple APNs Push Notification Daemon',
      type: 'Daemon Signature',
      patterns: 'courier.push.apple.com, apsd binary',
      action: 'Flag as OS_TELEMETRY (Confidence 92%)',
      status: 'ACTIVE',
    },
    {
      id: 'FP-RULE-03',
      name: 'CDN Edge Anycast & Asset Resolution',
      type: 'ASN & Domain Certificate Chain',
      patterns: 'cloudflare.com, cloudfront.net, googleapis.com',
      action: 'Flag as CDN_TRAFFIC (Confidence 92%)',
      status: 'ACTIVE',
    },
    {
      id: 'FP-RULE-04',
      name: 'HTTP OPTIONS / CORS Preflight Filter',
      type: 'Payload Heuristic',
      patterns: 'BytesSent < 400B AND BytesRecv < 400B AND Duration < 1s',
      action: 'Flag as CORS_PREFLIGHT (Confidence 84%)',
      status: 'ACTIVE',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>False-Positive & Telemetry Verification Engine</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                    Feature 5
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Distinguishes benign OS telemetry, CDN beacons, and CORS preflights from authentic interactive Shadow IT SaaS.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-bold font-mono">
              92.6% Alert Noise Suppressed
            </span>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px]">Static SIEM False-Alarm Rate:</span>
            <div className="text-lg font-bold text-rose-400 mt-0.5">28.5% (High Noise)</div>
            <p className="text-[10px] text-slate-500 mt-1">Triggers alert on every non-browser HTTP port</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[11px]">Unsupervised K-Means Only:</span>
            <div className="text-lg font-bold text-amber-400 mt-0.5">14.8% (Moderate Noise)</div>
            <p className="text-[10px] text-slate-500 mt-1">Flags periodic background bursts as anomalies</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-emerald-500/30">
            <span className="text-emerald-400 text-[11px] font-semibold">Our Proposed Architecture:</span>
            <div className="text-lg font-bold text-emerald-300 mt-0.5">2.1% (Pristine Signal)</div>
            <p className="text-[10px] text-slate-400 mt-1">Telemetry heuristic + EMA stabilization gating</p>
          </div>
        </div>
      </div>

      {/* Interactive Telemetry Test Sandbox */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-2">
          <Sliders className="h-4 w-4 text-cyan-400" />
          <span>Interactive False-Positive Verification Sandbox</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Test how incoming network flows and domain strings are evaluated by the multi-factor verification engine.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Controls */}
          <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Destination Domain:</label>
              <input
                id="input-test-fp-domain"
                type="text"
                value={testDomain}
                onChange={(e) => setTestDomain(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Process Name:</label>
                <input
                  id="input-test-fp-process"
                  type="text"
                  value={testProcess}
                  onChange={(e) => setTestProcess(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">OS Daemon Flag:</label>
                <select
                  id="select-test-daemon"
                  value={isDaemonFlag ? 'true' : 'false'}
                  onChange={(e) => setIsDaemonFlag(e.target.value === 'true')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="true">True (OS Kernel / Daemon)</option>
                  <option value="false">False (User Interactive Executable)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Bytes Sent:</label>
                <input
                  id="input-test-bytes-sent"
                  type="number"
                  value={testBytesSent}
                  onChange={(e) => setTestBytesSent(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Bytes Received:</label>
                <input
                  id="input-test-bytes-recv"
                  type="number"
                  value={testBytesRecv}
                  onChange={(e) => setTestBytesRecv(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Presets */}
            <div className="pt-2 flex flex-wrap gap-1.5">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Load Presets:</span>
              <button
                onClick={() => {
                  setTestDomain('update.microsoft.com');
                  setTestProcess('svchost.exe');
                  setIsDaemonFlag(true);
                  setTestBytesSent(15000);
                  setTestBytesRecv(450000000);
                }}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px] text-slate-300 border border-slate-700 cursor-pointer"
              >
                Windows Update
              </button>
              <button
                onClick={() => {
                  setTestDomain('api.deepseek.com');
                  setTestProcess('deepseek-agent.exe');
                  setIsDaemonFlag(false);
                  setTestBytesSent(48000000);
                  setTestBytesRecv(1200000);
                }}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px] text-rose-300 border border-slate-700 cursor-pointer"
              >
                DeepSeek AI (Shadow IT)
              </button>
              <button
                onClick={() => {
                  setTestDomain('login.tailscale.com');
                  setTestProcess('tailscaled');
                  setIsDaemonFlag(false);
                  setTestBytesSent(125000000);
                  setTestBytesRecv(8900000);
                }}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px] text-amber-300 border border-slate-700 cursor-pointer"
              >
                Tailscale P2P Mesh
              </button>
            </div>
          </div>

          {/* Engine Result */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-slate-300">Verification Engine Verdict:</span>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  testResult.isFalsePositive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}>
                  {testResult.isFalsePositive ? 'BENIGN TELEMETRY (FALSE POSITIVE)' : 'CONFIRMED SHADOW IT CANDIDATE'}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[11px] block">Confidence Rating:</span>
                  <span className="font-mono font-bold text-sm text-cyan-300">{testResult.confidence}%</span>
                </div>

                {testResult.serviceType && (
                  <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[11px] block">Identified Service Type:</span>
                    <span className="font-mono text-xs text-indigo-300">{testResult.serviceType}</span>
                  </div>
                )}

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[11px] block mb-1">Decision Rationale:</span>
                  <p className="text-slate-200 leading-relaxed text-[11px]">{testResult.rationale}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
              {testResult.isFalsePositive ? (
                <span className="text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Alert automatically suppressed. SOC analyst will not be alerted.</span>
                </span>
              ) : (
                <span className="text-rose-400 flex items-center space-x-1">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Escalated to 5-Step Incident Governance & Employee Justification Queue.</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rules Registry Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 bg-slate-950/40">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Active Telemetry Verification Heuristics & Rules
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Rule ID</th>
                <th className="py-2.5 px-4">Rule Name</th>
                <th className="py-2.5 px-4">Verification Type</th>
                <th className="py-2.5 px-4">Signature Patterns</th>
                <th className="py-2.5 px-4">Action & Classification</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {verificationRules.map(rule => (
                <tr key={rule.id} className="hover:bg-slate-850 transition-colors">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-cyan-400">{rule.id}</td>
                  <td className="py-2.5 px-4 font-semibold text-white">{rule.name}</td>
                  <td className="py-2.5 px-4 text-slate-400">{rule.type}</td>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-300">{rule.patterns}</td>
                  <td className="py-2.5 px-4 text-emerald-400 font-mono text-[11px]">{rule.action}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                      {rule.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
