import React from "react";
import { Sidebar, Plus, Maximize2, Minimize2, X } from "lucide-react";

interface HeaderProps {
  onToggleSidebar: () => void;
  onNewChat: () => void;
  onResetSession?: () => void;
  isSidebarOpen: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onNewChat,
  onResetSession,
  isSidebarOpen,
  isFullscreen,
  onToggleFullscreen,
  onClose,
}) => {
  return (
    <header className="flex items-center justify-between px-5 py-3.5 bg-white/80 backdrop-blur-md border-b border-gray-100/80 text-gray-800 select-none shrink-0">
      {/* Left Action Icons */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          title={isSidebarOpen ? "关闭历史列表" : "历史对话列表"}
          className={`p-1 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer ${
            isSidebarOpen ? "bg-gray-100 text-gray-900" : ""
          }`}
        >
          <Sidebar className="w-5 h-5 stroke-[1.8]" />
        </button>

        <button
          onClick={onNewChat}
          title="开启新对话"
          className="p-1 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <Plus className="w-5 h-5 stroke-[1.8]" />
        </button>
      </div>

      {/* Center Title */}
      <div className="flex items-center">
        <h1 className="text-base font-bold text-gray-900 tracking-tight">
          AI智能助手
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleFullscreen}
          title={isFullscreen ? "嵌入模式" : "全屏模式"}
          className="p-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4 stroke-[1.8]" />
          ) : (
            <Maximize2 className="w-4 h-4 stroke-[1.8]" />
          )}
        </button>

        <button
          onClick={onClose || onResetSession}
          title="收起助手 (回到悬浮球)"
          className="p-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[1.8]" />
        </button>
      </div>
    </header>
  );
};
