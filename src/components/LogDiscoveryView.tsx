import React, { useState } from 'react';
import { 
  Layers, 
  Search, 
  Filter, 
  PlusCircle, 
  Upload, 
  Sparkles, 
  CheckCircle, 
  ShieldAlert, 
  Activity,
  Cpu,
  ArrowRight,
  Terminal,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Copy,
  Check,
  Play
} from 'lucide-react';
import { FirewallLog, EventMatrixRow } from '../types';
import { buildEventMatrixRow, runAnomalyPipeline, verifyFalsePositive, calculateExplainableRisk } from '../lib/algorithms';
import { THREAT_SCENARIO_TEMPLATES, ThreatScenarioTemplate } from '../lib/templates';

interface LogDiscoveryViewProps {
  logs: FirewallLog[];
  onAddLogs: (newLogs: FirewallLog[]) => void;
  onSelectLogForInspection: (matrix: EventMatrixRow, log: FirewallLog) => void;
}

export const LogDiscoveryView: React.FC<LogDiscoveryViewProps> = ({
  logs,
  onAddLogs,
  onSelectLogForInspection,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProtocol, setSelectedProtocol] = useState('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | 'SHADOW' | 'BACKGROUND' | 'SANCTIONED'>('ALL');
  const [viewFormat, setViewFormat] = useState<'GRID' | 'CEF_SYSLOG' | 'EVE_JSON' | 'CSV'>('GRID');
  const [copiedText, setCopiedText] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  const filteredLogs = logs.filter(log => {
    if (selectedProtocol !== 'ALL' && log.protocol !== selectedProtocol) return false;
    if (selectedType === 'BACKGROUND' && !log.isBackgroundService) return false;
    if (selectedType === 'SHADOW' && (log.isBackgroundService || log.applicationName.includes('Microsoft') || log.applicationName.includes('Slack'))) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        log.applicationName.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.destDomain.toLowerCase().includes(q) ||
        log.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Simulator Triggers
  const handleInjectScenario = (scenario: ThreatScenarioTemplate) => {
    setActiveScenarioId(scenario.id);
    const sampleLog: FirewallLog = {
      id: `log-live-${Date.now()}`,
      timestamp: new Date().toISOString(),
      srcIp: '10.240.14.88',
      srcHost: 'FIN-WS-88',
      destIp: scenario.destIp,
      destDomain: scenario.destDomain,
      destPort: scenario.protocol === 'HTTPS' ? 443 : scenario.protocol === 'TCP' ? 4443 : 51820,
      protocol: scenario.protocol,
      bytesSent: scenario.bytesSent,
      bytesReceived: scenario.bytesReceived,
      durationSec: scenario.durationSec,
      packetCount: Math.floor(scenario.bytesSent / 1400),
      user: scenario.user,
      department: scenario.department,
      applicationName: scenario.appName,
      category: scenario.category,
      processName: scenario.processName,
      isBackgroundService: scenario.isBackground,
      action: scenario.expectedRisk === 'CRITICAL' ? 'ALERT' : 'ALLOW',
    };

    onAddLogs([sampleLog]);
    setTimeout(() => setActiveScenarioId(null), 1200);
  };

  const generateCefLogs = () => {
    return filteredLogs.slice(0, 15).map(l => 
      `CEF:0|CitadelSecOps|PerimeterNGFW|2.4.1|FLOW_EVENT|${l.applicationName}|${l.action === 'ALERT' ? 8 : 3}|src=${l.srcIp} spt=54321 dst=${l.destIp} dpt=${l.destPort} proto=${l.protocol} suser=${l.user} cs1=${l.department} cs2=${l.destDomain} out=${l.bytesSent} in=${l.bytesReceived} act=${l.action}`
    ).join('\n');
  };

  const generateEveJson = () => {
    return JSON.stringify(filteredLogs.slice(0, 10).map(l => ({
      timestamp: l.timestamp,
      event_type: "flow",
      src_ip: l.srcIp,
      dest_ip: l.destIp,
      dest_port: l.destPort,
      proto: l.protocol,
      app_proto: l.protocol.toLowerCase(),
      flow: {
        bytes_toserver: l.bytesSent,
        bytes_toclient: l.bytesReceived,
        duration: l.durationSec,
        pkts_toserver: Math.floor(l.bytesSent / 1400)
      },
      shadow_it: {
        app_name: l.applicationName,
        user: l.user,
        department: l.department,
        is_background: l.isBackgroundService
      }
    })), null, 2);
  };

  const generateCsv = () => {
    const headers = "id,timestamp,application,category,user,department,srcIp,destDomain,protocol,bytesSent,bytesReceived,isBackground\n";
    const rows = filteredLogs.slice(0, 25).map(l => 
      `"${l.id}","${l.timestamp}","${l.appName || l.applicationName}","${l.category}","${l.user}","${l.department}","${l.srcIp}","${l.destDomain}","${l.protocol}",${l.bytesSent},${l.bytesReceived},${l.isBackgroundService}`
    ).join('\n');
    return headers + rows;
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Threat Scenario Injection Templates */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                NetFlow & Firewall Telemetry Ingestion Engine
              </h2>
              <p className="text-xs text-slate-400">
                Live wire-speed packet inspection & statistical behavioral telemetry pipeline
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-500">Live Ingested:</span>
            <span className="px-2.5 py-0.5 bg-slate-800 text-white font-mono text-xs rounded border border-slate-700 font-bold">
              {logs.length} Events
            </span>
          </div>
        </div>

        {/* Threat Scenario Templates Toolbar */}
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Simulate Threat & Behavioral Drift Scenario:</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">1-Click Live Ingestion</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {THREAT_SCENARIO_TEMPLATES.map(scen => {
              const isInjecting = activeScenarioId === scen.id;
              return (
                <button
                  key={scen.id}
                  id={`btn-inject-${scen.id}`}
                  onClick={() => handleInjectScenario(scen)}
                  className={`p-2 rounded-lg border text-left text-xs transition-all cursor-pointer flex flex-col justify-between ${
                    isInjecting
                      ? 'bg-indigo-600 text-white border-indigo-400 scale-[0.98]'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-bold text-[11px] truncate">{scen.title}</span>
                    <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                      scen.expectedRisk === 'CRITICAL' ? 'bg-red-900/60 text-red-300' :
                      scen.expectedRisk === 'HIGH' ? 'bg-amber-900/60 text-amber-300' :
                      'bg-emerald-900/60 text-emerald-300'
                    }`}>
                      {scen.expectedRisk}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 line-clamp-2 leading-tight">
                    {scen.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter & Format Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            id="input-log-search"
            type="text"
            placeholder="Search app, user, domain, or IP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Badges & Format Switcher */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-1">
            {['ALL', 'SHADOW', 'BACKGROUND'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t as any)}
                className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedType === t
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

          {/* Format Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setViewFormat('GRID')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                viewFormat === 'GRID' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Structured Table View"
            >
              Grid
            </button>
            <button
              onClick={() => setViewFormat('CEF_SYSLOG')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                viewFormat === 'CEF_SYSLOG' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Common Event Format (CEF)"
            >
              CEF
            </button>
            <button
              onClick={() => setViewFormat('EVE_JSON')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                viewFormat === 'EVE_JSON' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Suricata EVE JSON Format"
            >
              JSON
            </button>
            <button
              onClick={() => setViewFormat('CSV')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                viewFormat === 'CSV' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="CSV Spreadsheet Format"
            >
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Format View 1: High Density Table */}
      {viewFormat === 'GRID' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 text-[10px] uppercase font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Application / Process</th>
                  <th className="p-3">User & Host</th>
                  <th className="p-3">Destination Socket</th>
                  <th className="p-3">Volume (Tx / Rx)</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Telemetry Type</th>
                  <th className="p-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredLogs.map(log => {
                  const matrix = buildEventMatrixRow(log);
                  const isLargeExfil = log.bytesSent > 50000000;
                  return (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition-colors font-mono">
                      <td className="p-3">
                        <div className="font-bold text-slate-100 font-sans">{log.applicationName}</div>
                        <div className="text-[10px] text-slate-500">{log.processName} • {log.category}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-slate-300 font-sans font-medium">{log.user}</div>
                        <div className="text-[10px] text-slate-500">{log.department} • {log.srcIp}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-slate-300">{log.destDomain}</div>
                        <div className="text-[10px] text-slate-500">{log.destIp}:{log.destPort} ({log.protocol})</div>
                      </td>
                      <td className="p-3">
                        <div className={`font-bold ${isLargeExfil ? 'text-red-400' : 'text-slate-300'}`}>
                          ↑ {(log.bytesSent / (1024 * 1024)).toFixed(1)} MB
                        </div>
                        <div className="text-[10px] text-slate-500">
                          ↓ {(log.bytesReceived / (1024 * 1024)).toFixed(1)} MB
                        </div>
                      </td>
                      <td className="p-3 text-slate-400">
                        {log.durationSec}s
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                          log.isBackgroundService
                            ? 'bg-slate-800 text-slate-400 border-slate-700'
                            : isLargeExfil
                            ? 'bg-red-950/60 text-red-300 border-red-800'
                            : 'bg-indigo-950/60 text-indigo-300 border-indigo-800'
                        }`}>
                          {log.isBackgroundService ? 'Background OS' : 'User Session'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-sans">
                        <button
                          onClick={() => onSelectLogForInspection(matrix, log)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded text-xs transition-colors cursor-pointer"
                        >
                          Inspect Math
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Format View 2: CEF / Syslog */}
      {viewFormat === 'CEF_SYSLOG' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              ArcSight CEF (Common Event Format) Stream
            </span>
            <button
              onClick={() => handleCopy(generateCefLogs())}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs flex items-center gap-1.5"
            >
              {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedText ? 'Copied CEF' : 'Copy Stream'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-950 rounded-lg text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
            {generateCefLogs()}
          </pre>
        </div>
      )}

      {/* Format View 3: Suricata EVE JSON */}
      {viewFormat === 'EVE_JSON' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              Suricata EVE.json Flow Telemetry Schema
            </span>
            <button
              onClick={() => handleCopy(generateEveJson())}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs flex items-center gap-1.5"
            >
              {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedText ? 'Copied JSON' : 'Copy JSON'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-950 rounded-lg text-cyan-300 font-mono text-[11px] overflow-x-auto max-h-[500px] leading-relaxed border border-slate-800">
            {generateEveJson()}
          </pre>
        </div>
      )}

      {/* Format View 4: CSV Export */}
      {viewFormat === 'CSV' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              RFC 4180 CSV Export Matrix
            </span>
            <button
              onClick={() => handleCopy(generateCsv())}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs flex items-center gap-1.5"
            >
              {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedText ? 'Copied CSV' : 'Copy CSV'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-950 rounded-lg text-indigo-300 font-mono text-[11px] overflow-x-auto max-h-[500px] leading-relaxed border border-slate-800">
            {generateCsv()}
          </pre>
        </div>
      )}
    </div>
  );
};
