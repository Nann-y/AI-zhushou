import React from "react";
import { Camera, Cpu, Activity, Play, Settings, RefreshCw, Layers, ShieldCheck, Sparkles, CheckCircle2, AlertTriangle, Monitor } from "lucide-react";

interface HostBackgroundProps {
  onOpenAssistant: () => void;
  isAssistantOpen: boolean;
  onOpenSettings: () => void;
  isFloatingBallVisible?: boolean;
}

export const HostBackground: React.FC<HostBackgroundProps> = ({
  onOpenAssistant,
  isAssistantOpen,
  onOpenSettings,
  isFloatingBallVisible = true,
}) => {
  return (
    <div className="w-full h-full bg-[#18191c] text-gray-200 font-sans flex flex-col overflow-hidden select-none relative">
      {/* Top Header Bar of Industrial Host System */}
      <header className="h-12 bg-[#212226] border-b border-gray-800 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-blue-600/20 text-blue-400 border border-blue-500/30 px-2.5 py-1 rounded-md text-xs font-semibold">
            <Camera className="w-3.5 h-3.5" />
            <span>MVS Vision Studio</span>
          </div>
          <span className="text-gray-500 text-xs">|</span>
          <h1 className="text-xs font-medium text-gray-300 hidden sm:block">
            工业机器视觉工控控制台 - 产线 01 通道 (MV-CA050-10GM)
          </h1>
        </div>

        {/* System Metric Pills & AI Launch Button */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="hidden md:flex items-center space-x-3 text-gray-400">
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-gray-300 font-mono">60.0 FPS</span>
            </span>
            <span className="text-gray-600">|</span>
            <span className="text-gray-400 font-mono">CPU: 14%</span>
            <span className="text-gray-600">|</span>
            <span className="text-gray-400 font-mono">硬触发 (Opto)</span>
          </div>

          <button
            onClick={onOpenSettings}
            title="软件系统设置"
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white rounded-md text-xs font-medium border border-gray-700/60 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-orange-400" />
            <span className="hidden sm:inline">软件设置</span>
          </button>

          <button
            onClick={onOpenAssistant}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer ${
              isAssistantOpen
                ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md hover:shadow-orange-500/20"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>{isAssistantOpen ? "AI助手已展开" : "唤起 AI 智能助手"}</span>
          </button>
        </div>
      </header>

      {/* Main Vision Workspace Layout */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3">
        {/* Left: Industrial Camera Stream / Inspection Viewport */}
        <div className="flex-1 bg-[#121316] rounded-xl border border-gray-800/80 flex flex-col overflow-hidden relative">
          {/* Canvas Viewport Toolbar */}
          <div className="h-9 bg-[#1b1c20] px-3 border-b border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-emerald-400 flex items-center space-x-1">
                <Play className="w-3 h-3 fill-current" />
                <span>实时抓拍采集</span>
              </span>
              <span>分辨率: 2448 × 2048</span>
              <span>格式: Mono8</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-1.5 py-0.5 bg-gray-800 rounded text-[10px] text-gray-300">如需要选型与调优，点击右侧AI</span>
            </div>
          </div>

          {/* Video Stream Canvas Simulation */}
          <div className="flex-1 relative bg-[#0a0a0c] flex items-center justify-center p-4 overflow-hidden">
            {/* Grid background */}
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage: `radial-gradient(#4b5563 1px, transparent 1px)`,
                backgroundSize: "20px 20px",
              }}
            />

            {/* Simulated PCB Industrial Inspection Item */}
            <div className="relative w-full max-w-lg aspect-4/3 bg-[#1e251e] rounded-lg border border-emerald-900/40 shadow-2xl overflow-hidden flex flex-col items-center justify-center p-6">
              {/* Circuit traces mockup */}
              <div className="w-full h-full border-2 border-emerald-800/50 rounded flex flex-col justify-between p-4 relative">
                <div className="flex justify-between items-center text-[10px] text-emerald-400 font-mono">
                  <span>DUT: Industrial PCB Board #0824</span>
                  <span className="text-emerald-300 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700">PASS (置信度 99.4%)</span>
                </div>

                {/* Bounding box for inspection */}
                <div className="absolute top-1/3 left-1/4 w-36 h-28 border-2 border-amber-400 bg-amber-500/10 rounded flex flex-col justify-between p-1">
                  <span className="text-[9px] bg-amber-500 text-gray-900 font-bold px-1 rounded self-start">ROI_1: 芯片引脚焊点</span>
                  <span className="text-[8px] text-amber-300 font-mono self-end">OK: 0.02mm</span>
                </div>

                <div className="absolute bottom-6 right-8 w-28 h-20 border-2 border-blue-400 bg-blue-500/10 rounded flex flex-col justify-between p-1">
                  <span className="text-[9px] bg-blue-500 text-white font-bold px-1 rounded self-start">ROI_2: QR二维码</span>
                  <span className="text-[8px] text-blue-200 font-mono">SN-202688921</span>
                </div>

                {/* Reticle Crosshair */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-8 h-8 border border-rose-500/40 rounded-full flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                  </div>
                </div>

                <div className="text-[10px] text-gray-400 font-mono flex justify-between pt-2 border-t border-emerald-900/30">
                  <span>曝光时间: 5000 µs</span>
                  <span>增益: 12.0 dB</span>
                  <span>光源: 24V 白色环形光源</span>
                </div>
              </div>
            </div>

            {/* Bottom Floating Hint Overlay */}
            {!isAssistantOpen && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-900/90 border border-orange-500/40 px-4 py-2 rounded-full shadow-xl flex items-center space-x-2 text-xs text-orange-200 backdrop-blur-md animate-pulse cursor-pointer" onClick={onOpenAssistant}>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>遇到视觉调试或相机选型问题？点击右下角悬浮球随时发起 AI 问答</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Host Stats Column */}
        <div className="w-72 bg-[#191a1d] rounded-xl border border-gray-800/80 p-3 hidden xl:flex flex-col gap-3">
          <div className="text-xs font-semibold text-gray-300 flex items-center justify-between pb-2 border-b border-gray-800">
            <span className="flex items-center space-x-1.5">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>检测状态与日志</span>
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">运行中</span>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-[#202226] p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400">今日检测总数</div>
              <div className="text-base font-bold text-gray-100 font-mono mt-0.5">128,450</div>
            </div>
            <div className="bg-[#202226] p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400">良品率 (Pass Rate)</div>
              <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">99.82%</div>
            </div>
          </div>

          {/* Preset AI Assistant Topics Card */}
          <div className="bg-gradient-to-br from-orange-950/30 to-purple-950/20 border border-orange-500/30 p-3 rounded-xl flex flex-col gap-2">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-orange-300">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI 视觉支持助手</span>
            </div>
            <p className="text-[11px] text-gray-300 leading-relaxed">
              内嵌式智能助手，随时为您解答 MVS 软件配置、工控机硬件接线、相机触发丢帧诊断以及选型方案。
            </p>
            <button
              onClick={onOpenAssistant}
              className="mt-1 w-full py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-center space-x-1"
            >
              <span>立即展开 AI 弹窗</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
