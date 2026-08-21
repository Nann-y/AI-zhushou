import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { WelcomeHero } from "./components/WelcomeHero";
import { ChatMessages } from "./components/ChatMessages";
import { InputArea } from "./components/InputArea";
import { FloatingBall } from "./components/FloatingBall";
import { HostBackground } from "./components/HostBackground";
import { SettingsModal } from "./components/SettingsModal";
import { AssistantMode, AttachmentItem, ChatMessage, ChatSession, PresetQuestion } from "./types";
import { Settings, Eye, X } from "lucide-react";

const LOCAL_STORAGE_KEY = "ai_assistant_sessions_v1";

const DEFAULT_PRESETS: PresetQuestion[] = [
  {
    id: "1",
    title: "怎样使用AI助手？",
    prompt: "请详细介绍一下 AI 智能助手的核心功能、如何进行机器视觉问答以及代码生成技巧。",
  },
  {
    id: "2",
    title: "MVS是什么？",
    prompt: "请详细解释什么是 MVS (Machine Vision Software) 工业机器视觉客户端？它有哪些关键功能与配置项？",
  },
  {
    id: "3",
    title: "怎样安装相机？",
    prompt: "请提供工业相机（GigE/USB3.0）的标准物理安装、硬件接线、电源供电以及与工控机（IPC）连接的完整指南。",
  },
];

export default function App() {
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedMode, setSelectedMode] = useState<AssistantMode>("快速模式");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [presetQuestions, setPresetQuestions] = useState<PresetQuestion[]>(DEFAULT_PRESETS);

  // Settings & Floating Ball States
  const [isFloatingBallVisible, setIsFloatingBallVisible] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [hasUnreadCompletion, setHasUnreadCompletion] = useState<boolean>(false);
  const [hideToastMessage, setHideToastMessage] = useState<string | null>(null);

  // Track task completion
  const prevIsLoadingRef = useRef<boolean>(false);

  useEffect(() => {
    if (prevIsLoadingRef.current && !isLoading) {
      // AI generation finished!
      if (!isAssistantOpen) {
        setHasUnreadCompletion(true);
      }
    }
    prevIsLoadingRef.current = isLoading;
  }, [isLoading, isAssistantOpen]);

  // Open assistant wrapper that clears unread completion badge
  const handleOpenAssistant = () => {
    setIsAssistantOpen(true);
    setHasUnreadCompletion(false);
  };

  // Hide Floating Ball with toast notification
  const handleHideFloatingBall = () => {
    setIsFloatingBallVisible(false);
    setHideToastMessage("悬浮球已隐藏。您可在顶部「软件设置」中随时重新开启显示悬浮球。");
    setTimeout(() => {
      setHideToastMessage(null);
    }, 5000);
  };

  // Sessions state
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed to parse saved sessions from localStorage", e);
    }
    const initId = Date.now().toString();
    return [
      {
        id: initId,
        title: "新对话",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || Date.now().toString();
  });

  // Toggle fullscreen mode and automatically expand sidebar when entering full screen
  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        setIsSidebarOpen(true);
      }
      return next;
    });
  };

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.warn("Failed to save sessions", e);
    }
  }, [sessions]);

  // Fetch preset questions from API
  useEffect(() => {
    fetch("/api/preset-questions")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPresetQuestions(data);
        }
      })
      .catch((err) => console.log("Using default presets", err));
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  // Create New Chat Session
  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: "新对话",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  // Reset current session
  const handleResetSession = () => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, messages: [], title: "新对话", updatedAt: Date.now() }
          : s
      )
    );
  };

  // Pin / Unpin session
  const handlePinSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isPinned: !s.isPinned } : s))
    );
  };

  // Rename session title
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  };

  // Delete session
  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const newS: ChatSession = {
          id: Date.now().toString(),
          title: "新对话",
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [],
        };
        setActiveSessionId(newS.id);
        return [newS];
      }
      if (id === activeSessionId) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Send Message Logic
  const handleSendMessage = async (
    text: string,
    mode: AssistantMode,
    attachments?: AttachmentItem[]
  ) => {
    if ((!text.trim() && (!attachments || attachments.length === 0)) || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: Date.now(),
      attachments: attachments && attachments.length > 0 ? attachments : undefined,
      attachment: attachments && attachments.length > 0 ? attachments[0] : undefined,
    };

    // Update session title if first message
    const updatedMessages = [...messages, userMsg];
    const newTitle =
      messages.length === 0
        ? text.trim().slice(0, 18) || (attachments && attachments[0]?.name) || "新对话"
        : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: newTitle,
              updatedAt: Date.now(),
              messages: updatedMessages,
            }
          : s
      )
    );

    setIsLoading(true);

    try {
      const firstImage = attachments?.find((a) => a.type === "image");
      const attachmentsSummary = attachments
        ?.map((a) => {
          if (a.textContent) return `[附件文件: ${a.name}]\n${a.textContent.slice(0, 3000)}`;
          return `[附件文件: ${a.name} (${a.type})]`;
        })
        .join("\n\n");

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          mode: mode,
          attachmentsSummary,
          image: firstImage
            ? {
                data: firstImage.data,
                mimeType: firstImage.mimeType,
              }
            : undefined,
        }),
      });

      const data = await res.json();

      const assistantReply = data.reply || "服务器响应解析失败，请重试。";

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: assistantReply,
        timestamp: Date.now(),
        mode: mode,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                updatedAt: Date.now(),
                messages: [...s.messages, assistantMsg],
              }
            : s
        )
      );
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `抱歉，发送消息时遇到了错误：${err.message || "无法连接到服务器"}。请重试。`,
        timestamp: Date.now(),
        mode: mode,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                updatedAt: Date.now(),
                messages: [...s.messages, errorMsg],
              }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (messages.length === 0 || isLoading) return;
    const lastUserIndex = messages.map((m) => m.role).lastIndexOf("user");
    if (lastUserIndex === -1) return;

    const lastUserMsg = messages[lastUserIndex];
    // Remove last assistant message
    const trimmedMessages = messages.slice(0, lastUserIndex);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              messages: trimmedMessages,
            }
          : s
      )
    );

    handleSendMessage(
      lastUserMsg.content,
      selectedMode,
      lastUserMsg.attachments || (lastUserMsg.attachment ? [lastUserMsg.attachment] : undefined)
    );
  };

  return (
    <div className="w-screen h-screen overflow-hidden relative font-sans text-gray-800 bg-gray-900 select-none">
      {/* 1. Industrial Host System Web Page Background */}
      <HostBackground
        onOpenAssistant={handleOpenAssistant}
        isAssistantOpen={isAssistantOpen}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isFloatingBallVisible={isFloatingBallVisible}
      />

      {/* 2. Floating Ball Trigger Widget (With drag, docking, right-click, and running state) */}
      <FloatingBall
        isOpen={isAssistantOpen}
        onOpenAssistant={handleOpenAssistant}
        isLoading={isLoading}
        hasUnreadCompletion={hasUnreadCompletion}
        onClearUnread={() => setHasUnreadCompletion(false)}
        isVisible={isFloatingBallVisible}
        onHideBall={handleHideFloatingBall}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* 3. Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isFloatingBallVisible={isFloatingBallVisible}
        onToggleFloatingBall={(val) => setIsFloatingBallVisible(val)}
      />

      {/* 4. Hide Ball Toast Notification */}
      {hideToastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#25282f] border border-orange-500/50 text-gray-200 text-xs px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-3 animate-fadeIn">
          <span className="text-orange-300">{hideToastMessage}</span>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="px-2.5 py-1 bg-orange-500 hover:bg-orange-600 text-white rounded-md text-[11px] font-medium transition-colors cursor-pointer"
          >
            打开软件设置
          </button>
          <button
            onClick={() => setHideToastMessage(null)}
            className="p-1 text-gray-400 hover:text-white rounded-md transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 5. Dark Backdrop Overlay when Drawer is Open (Non-fullscreen mode) */}
      <div
        onClick={() => setIsAssistantOpen(false)}
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-30 transition-opacity duration-300 cursor-pointer ${
          isAssistantOpen && !isFullscreen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        title="点击背景可收起 AI 助手"
      />

      {/* 4. Embedded AI Assistant Popup Panel / Fullscreen Window */}
      <div
        className={`bg-white flex flex-col overflow-hidden shadow-2xl transition-all duration-300 ease-in-out z-40 ${
          isFullscreen
            ? isAssistantOpen
              ? "fixed inset-0 rounded-none h-screen w-screen z-50 opacity-100 pointer-events-auto scale-100"
              : "fixed inset-0 rounded-none h-screen w-screen z-50 opacity-0 pointer-events-none scale-95"
            : `fixed top-0 right-0 bottom-0 w-full sm:w-[440px] md:w-[460px] lg:w-[480px] h-full border-l border-gray-200/80 ${
                isAssistantOpen
                  ? "translate-x-0 opacity-100 pointer-events-auto"
                  : "translate-x-full opacity-0 pointer-events-none"
              }`
        }`}
      >
          {/* Soft Background Radial Gradient behind content matching screenshot */}
          <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-orange-100/40 via-purple-50/20 to-transparent pointer-events-none z-0" />

          {/* Top Window Header */}
          <Header
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            onNewChat={handleNewChat}
            onResetSession={handleResetSession}
            isSidebarOpen={isSidebarOpen}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onClose={() => setIsAssistantOpen(false)}
          />

          {/* Content Wrapper for Main Area & Optional Persistent Sidebar */}
          <div className="flex-1 flex flex-row min-h-0 overflow-hidden relative z-10 select-auto">
            {/* Sidebar Drawer vs Persistent Side Panel in Fullscreen */}
            {isSidebarOpen && isFullscreen ? (
              <Sidebar
                isOpen={true}
                isPersistent={true}
                onClose={() => setIsSidebarOpen(false)}
                sessions={sessions}
                activeSessionId={activeSessionId}
                onSelectSession={setActiveSessionId}
                onNewChat={handleNewChat}
                onDeleteSession={handleDeleteSession}
                onPinSession={handlePinSession}
                onRenameSession={handleRenameSession}
                presetQuestions={presetQuestions}
                onSelectPreset={(prompt) => handleSendMessage(prompt, selectedMode)}
              />
            ) : (
              <Sidebar
                isOpen={isSidebarOpen}
                isPersistent={false}
                onClose={() => setIsSidebarOpen(false)}
                sessions={sessions}
                activeSessionId={activeSessionId}
                onSelectSession={setActiveSessionId}
                onNewChat={handleNewChat}
                onDeleteSession={handleDeleteSession}
                onPinSession={handlePinSession}
                onRenameSession={handleRenameSession}
                presetQuestions={presetQuestions}
                onSelectPreset={(prompt) => handleSendMessage(prompt, selectedMode)}
              />
            )}

            {/* Right Main Column */}
            <div className="flex-1 flex flex-col min-w-0 h-full relative">
              <main className="flex-1 overflow-y-auto flex flex-col z-10 relative">
                {messages.length === 0 ? (
                  <WelcomeHero
                    presetQuestions={presetQuestions}
                    onSelectPreset={(prompt) => handleSendMessage(prompt, selectedMode)}
                    isLoading={isLoading}
                  />
                ) : (
                  <ChatMessages
                    messages={messages}
                    isLoading={isLoading}
                    onRegenerate={handleRegenerate}
                  />
                )}
              </main>

              {/* Bottom Input Area */}
              <div className="z-10 relative">
                <InputArea
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                  selectedMode={selectedMode}
                  onModeChange={setSelectedMode}
                />
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
