import React, { useState } from "react";
import { X, Settings, Sparkles, Camera, Cpu, Bell, Check, Shield } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isFloatingBallVisible: boolean;
  onToggleFloatingBall: (visible: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isFloatingBallVisible,
  onToggleFloatingBall,
}) => {
  const [activeTab, setActiveTab] = useState<"ai" | "camera" | "ipc">("ai");
  const [showSavedToast, setShowSavedToast] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setShowSavedToast(true);
    setTimeout(() => {
      setShowSavedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      {/* Modal Container */}
      <div className="w-full max-w-xl bg-[#1e2024] border border-gray-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-gray-200 text-sm">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#26282e] border-b border-gray-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="w-4 h-4 text-orange-400" />
            <h2 className="font-semibold text-gray-100 text-sm">软件系统配置 - MVS Vision Studio</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white hover:bg-gray-700/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-800 bg-[#191a1d] px-4 text-xs">
          <button
            onClick={() => setActiveTab("ai")}
            className={`py-2.5 px-3 border-b-2 font-medium flex items-center space-x-1.5 transition-colors cursor-pointer ${
              activeTab === "ai"
                ? "border-orange-500 text-orange-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 智能助手与悬浮球</span>
          </button>
          <button
            onClick={() => setActiveTab("camera")}
            className={`py-2.5 px-3 border-b-2 font-medium flex items-center space-x-1.5 transition-colors cursor-pointer ${
              activeTab === "camera"
                ? "border-orange-500 text-orange-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>工业相机采样</span>
          </button>
          <button
            onClick={() => setActiveTab("ipc")}
            className={`py-2.5 px-3 border-b-2 font-medium flex items-center space-x-1.5 transition-colors cursor-pointer ${
              activeTab === "ipc"
                ? "border-orange-500 text-orange-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>工控机硬件配置</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-6 flex-1 min-h-[260px] overflow-y-auto">
          {activeTab === "ai" && (
            <div className="space-y-5 animate-fadeIn">
              {/* Highlighted Toggle Switch: Show Floating Ball */}
              <div className="p-4 rounded-xl bg-[#25282f] border border-orange-500/30 flex items-center justify-between shadow-sm">
                <div className="space-y-1 pr-4">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-gray-100">显示 AI 悬浮球</span>
                    <span className="px-2 py-0.5 text-[10px] bg-orange-500/20 text-orange-300 rounded-full border border-orange-500/30">
                      推荐开启
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    在页面边缘常驻 AI 助手悬浮球，支持拖拽位置、边缘自动吸附以及任务生成状态动画与完成提示。
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={isFloatingBallVisible}
                    onChange={(e) => onToggleFloatingBall(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              {/* Status Hint */}
              <div className="p-3.5 rounded-xl bg-gray-800/60 border border-gray-700/60 text-xs text-gray-300 space-y-2">
                <div className="flex items-center space-x-1.5 font-medium text-amber-400">
                  <Bell className="w-3.5 h-3.5" />
                  <span>快捷操作提示：</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-gray-400 pl-1">
                  <li>右键点击悬浮球可快速开启菜单或隐藏悬浮球。</li>
                  <li>悬浮球贴近屏幕两侧边缘时会自动吸附变小，鼠标移上去会自动滑出。</li>
                  <li>重新加载页面时，悬浮球位置将自动重置回默认位置。</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "camera" && (
            <div className="space-y-4 text-xs text-gray-300 animate-fadeIn">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#25282f] rounded-lg border border-gray-700/60">
                  <div className="text-gray-400 mb-1">相机接口类型</div>
                  <div className="font-semibold text-gray-200">GigE 千兆网口 (MV-CA050)</div>
                </div>
                <div className="p-3 bg-[#25282f] rounded-lg border border-gray-700/60">
                  <div className="text-gray-400 mb-1">触发模式</div>
                  <div className="font-semibold text-gray-200">Hardware Opto (硬触发)</div>
                </div>
              </div>
              <p className="text-gray-400">若需调优像素格式或曝光参数，可随时在 AI 智能助手中输入“相机调试方案”。</p>
            </div>
          )}

          {activeTab === "ipc" && (
            <div className="space-y-4 text-xs text-gray-300 animate-fadeIn">
              <div className="p-3 bg-[#25282f] rounded-lg border border-gray-700/60 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">工控机型号：</span>
                  <span className="font-mono text-gray-200">IPC-610-L / Intel i7-12700K</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">GPU 加速：</span>
                  <span className="font-mono text-emerald-400">NVIDIA RTX 4060 Ti 16GB</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#26282e] border-t border-gray-700/80 flex items-center justify-between">
          {showSavedToast ? (
            <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-medium animate-fadeIn">
              <Check className="w-4 h-4" />
              <span>设置已成功保存！</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400">MVS 视觉控制台 v2.4</span>
          )}

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700/50 text-xs transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium text-xs transition-colors cursor-pointer shadow-md"
            >
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
