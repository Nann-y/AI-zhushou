import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  Pin,
  Edit2,
  Share2,
  MoreHorizontal,
  Check,
  X,
  Copy,
} from "lucide-react";
import { ChatSession, PresetQuestion } from "../types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onPinSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  presetQuestions: PresetQuestion[];
  onSelectPreset: (prompt: string) => void;
  isPersistent?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onPinSession,
  onRenameSession,
  presetQuestions,
  onSelectPreset,
  isPersistent = false,
}) => {
  const [openPinned, setOpenPinned] = useState(true);
  const [openSection7, setOpenSection7] = useState(true);
  const [openSection15, setOpenSection15] = useState(false);
  const [openSection30, setOpenSection30] = useState(false);

  // Active menu popover for a session id
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Inline editing title state
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitleInput, setEditTitleInput] = useState("");

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const editInputRef = useRef<HTMLInputElement>(null);

  // Close session action menu when clicking outside
  useEffect(() => {
    const handleDocumentClick = () => {
      if (activeMenuId) {
        setActiveMenuId(null);
      }
    };
    if (activeMenuId) {
      document.addEventListener("click", handleDocumentClick);
    }
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, [activeMenuId]);

  useEffect(() => {
    if (editingSessionId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingSessionId]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleStartRename = (session: ChatSession, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitleInput(session.title || "新对话");
    setActiveMenuId(null);
  };

  const handleSaveRename = (id: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editTitleInput.trim()) {
      onRenameSession(id, editTitleInput.trim());
      showToast("重命名成功");
    }
    setEditingSessionId(null);
  };

  const handleShare = (session: ChatSession, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    const shareText = `【AI智能助手对话】${session.title || "机器视觉分析"}\n生成时间：${new Date(
      session.updatedAt || session.createdAt
    ).toLocaleString("zh-CN")}`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      showToast("对话信息已复制到剪贴板！");
    } else {
      showToast("已生成分享信息");
    }
  };

  // Divide sessions into Pinned and Chronological
  const pinnedSessions = sessions.filter((s) => s.isPinned);
  const unpinnedSessions = sessions.filter((s) => !s.isPinned);

  const renderSessionItem = (session: ChatSession) => {
    const isActive = session.id === activeSessionId;
    const isEditing = editingSessionId === session.id;
    const isMenuOpen = activeMenuId === session.id;

    if (isEditing) {
      return (
        <form
          key={session.id}
          onSubmit={(e) => handleSaveRename(session.id, e)}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center space-x-1 px-2 py-1 bg-white border border-orange-400 rounded-xl shadow-xs"
        >
          <input
            ref={editInputRef}
            type="text"
            value={editTitleInput}
            onChange={(e) => setEditTitleInput(e.target.value)}
            className="flex-1 text-xs text-gray-900 bg-transparent outline-none px-1 py-0.5"
            onKeyDown={(e) => {
              if (e.key === "Escape") setEditingSessionId(null);
            }}
          />
          <button
            type="submit"
            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
            title="保存"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditingSessionId(null)}
            className="p-1 text-gray-400 hover:bg-gray-100 rounded cursor-pointer"
            title="取消"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      );
    }

    return (
      <div
        key={session.id}
        onClick={() => {
          onSelectSession(session.id);
          if (!isPersistent) onClose();
        }}
        className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
          isActive
            ? "bg-gray-100 text-gray-900 font-medium"
            : "hover:bg-gray-50 text-gray-600"
        }`}
      >
        <div className="flex items-center space-x-1.5 min-w-0 pr-2">
          {session.isPinned && (
            <Pin className="w-3 h-3 text-orange-500 fill-orange-400 shrink-0 transform -rotate-45" />
          )}
          <span className="truncate">{session.title || "新对话"}</span>
        </div>

        {/* Action Controls Menu */}
        <div className="relative shrink-0 flex items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveMenuId(isMenuOpen ? null : session.id);
            }}
            className={`p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-opacity ${
              isMenuOpen ? "opacity-100 bg-gray-200/80" : "opacity-0 group-hover:opacity-100"
            }`}
            title="更多操作"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {/* Popover Action Menu */}
          {isMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 text-xs animate-fadeIn space-y-0.5"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPinSession(session.id);
                  setActiveMenuId(null);
                  showToast(session.isPinned ? "已取消置顶" : "已置顶对话");
                }}
                className="w-full flex items-center space-x-2 px-3 py-1.5 text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                <Pin className="w-3.5 h-3.5 text-orange-500" />
                <span>{session.isPinned ? "取消置顶" : "置顶对话"}</span>
              </button>

              <button
                onClick={(e) => handleStartRename(session, e)}
                className="w-full flex items-center space-x-2 px-3 py-1.5 text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                <span>重命名</span>
              </button>

              <button
                onClick={(e) => handleShare(session, e)}
                className="w-full flex items-center space-x-2 px-3 py-1.5 text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-purple-500" />
                <span>分享</span>
              </button>

              <div className="border-t border-gray-100 my-1" />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSession(session.id);
                  setActiveMenuId(null);
                  showToast("已删除对话");
                }}
                className="w-full flex items-center space-x-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 transition-colors font-medium"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>删除</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-gray-100 select-none relative">
      {/* Toast Overlay */}
      {toastMessage && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-[11px] px-3 py-1.5 rounded-full shadow-md animate-fadeIn flex items-center space-x-1.5 whitespace-nowrap">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header matching screenshot: "对话列表" + panel toggle icon */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-900">对话列表</h2>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          title="收起侧边栏"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* New Chat Button matching screenshot */}
      <div className="p-3">
        <button
          onClick={() => {
            onNewChat();
            if (!isPersistent) onClose();
          }}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-orange-50/50 hover:bg-orange-100/70 text-orange-600 border border-orange-300 rounded-xl font-semibold text-sm transition-all cursor-pointer shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          <span>新建对话</span>
        </button>
      </div>

      {/* Grouped Sessions List */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
        {/* 置顶对话 Section */}
        {pinnedSessions.length > 0 && (
          <div>
            <button
              onClick={() => setOpenPinned(!openPinned)}
              className="w-full flex items-center justify-between px-2 py-1.5 text-xs text-orange-600 font-semibold cursor-pointer"
            >
              <div className="flex items-center space-x-1">
                <Pin className="w-3 h-3 fill-orange-500" />
                <span>置顶对话</span>
              </div>
              {openPinned ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {openPinned && (
              <div className="mt-1 space-y-1">
                {pinnedSessions.map(renderSessionItem)}
              </div>
            )}
          </div>
        )}

        {/* 7天内 Section */}
        <div>
          <button
            onClick={() => setOpenSection7(!openSection7)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-xs text-gray-500 hover:text-gray-800 font-medium cursor-pointer"
          >
            <span>7天内</span>
            {openSection7 ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>

          {openSection7 && (
            <div className="mt-1 space-y-1">
              {unpinnedSessions.length === 0 && pinnedSessions.length === 0 ? (
                <div className="text-center py-4 text-xs text-gray-400">
                  暂无历史对话
                </div>
              ) : (
                unpinnedSessions.slice(0, 10).map(renderSessionItem)
              )}
            </div>
          )}
        </div>

        {/* 15天内 Section */}
        <div>
          <button
            onClick={() => setOpenSection15(!openSection15)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-xs text-gray-500 hover:text-gray-800 font-medium cursor-pointer"
          >
            <span>15天内</span>
            {openSection15 ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>

          {openSection15 && (
            <div className="mt-1 space-y-1">
              <div
                onClick={() => onSelectPreset("工控机GigE网卡巨帧与Buffer设置排查指南")}
                className="px-3 py-2 rounded-xl text-xs text-gray-600 hover:bg-gray-50 cursor-pointer truncate"
              >
                工控机GigE网卡巨帧配置
              </div>
            </div>
          )}
        </div>

        {/* 30天内 Section */}
        <div>
          <button
            onClick={() => setOpenSection30(!openSection30)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-xs text-gray-500 hover:text-gray-800 font-medium cursor-pointer"
          >
            <span>30天内</span>
            {openSection30 ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>

          {openSection30 && (
            <div className="mt-1 space-y-1">
              {presetQuestions.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectPreset(item.prompt)}
                  className="px-3 py-2 rounded-xl text-xs text-gray-600 hover:bg-gray-50 cursor-pointer truncate"
                >
                  {item.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // If persistent mode (e.g., in fullscreen or desktop layout)
  if (isPersistent) {
    return (
      <div className="w-60 h-full shrink-0 z-20">
        {sidebarContent}
      </div>
    );
  }

  // Drawer mode
  return (
    <div className="fixed inset-0 z-40 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      {/* Drawer Body */}
      <div className="relative w-64 max-w-[80vw] bg-white h-full shadow-2xl z-50 animate-slideRight">
        {sidebarContent}
      </div>
    </div>
  );
};


