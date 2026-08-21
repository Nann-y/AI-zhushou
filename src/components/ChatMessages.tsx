import React, { useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, Bot, User, Sparkles, RefreshCw, Eye } from "lucide-react";
import { ChatMessage } from "../types";
import { RobotAvatar } from "./RobotAvatar";

interface ChatMessagesProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onRegenerate: () => void;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  isLoading,
  onRegenerate,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 max-w-3xl mx-auto w-full">
      {messages.map((msg, index) => {
        const isAssistant = msg.role === "assistant";
        const isLastAssistant = isAssistant && index === messages.length - 1;

        return (
          <div
            key={msg.id}
            className={`flex items-start gap-3 animate-fadeIn ${
              isAssistant ? "justify-start" : "justify-end"
            }`}
          >
            {/* Assistant Avatar */}
            {isAssistant && (
              <div className="shrink-0 mt-0.5">
                <RobotAvatar
                  size="sm"
                  state={isLoading && isLastAssistant ? "thinking" : "default"}
                />
              </div>
            )}

            {/* Message Card */}
            <div
              className={`relative max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed shadow-2xs ${
                isAssistant
                  ? "bg-white text-gray-800 border border-gray-100 rounded-tl-xs"
                  : "bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-tr-xs shadow-xs"
              }`}
            >
              {/* Mode Badge for Assistant */}
              {isAssistant && msg.mode && (
                <div className="flex items-center space-x-1 mb-2 text-[11px] font-semibold text-orange-600 bg-orange-50/80 px-2.5 py-0.5 rounded-full w-fit border border-orange-100">
                  <Sparkles className="w-3 h-3" />
                  <span>{msg.mode}</span>
                </div>
              )}

              {/* Attachments Preview if present */}
              {((msg.attachments && msg.attachments.length > 0) || msg.attachment) && (
                <div className="mb-3 space-y-2">
                  {(msg.attachments || [msg.attachment!]).map((att, attIdx) => (
                    <div
                      key={att.id || attIdx}
                      className="rounded-xl overflow-hidden border border-gray-200/80 bg-white/10 backdrop-blur-xs p-2"
                    >
                      {att.type === "image" && att.previewUrl ? (
                        <div>
                          <img
                            src={att.previewUrl}
                            alt={att.name}
                            className="max-h-56 w-full object-contain rounded-lg bg-black/10"
                          />
                          <div className="mt-1 text-[11px] opacity-90 truncate">
                            📷 {att.name}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-xs">
                          <span className="text-base">
                            {att.type === "pdf"
                              ? "📄"
                              : att.type === "code"
                              ? "💻"
                              : att.type === "spreadsheet"
                              ? "📊"
                              : "📎"}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold truncate leading-tight">{att.name}</p>
                            <p className="text-[10px] opacity-75">
                              {att.type.toUpperCase()} 附件已投送给AI
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Content Body */}
              {isAssistant ? (
                <div className="prose prose-sm max-w-none text-gray-800 dark:prose-invert">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        return inline ? (
                          <code
                            className="bg-gray-100 text-orange-600 px-1.5 py-0.5 rounded-md font-mono text-xs"
                            {...props}
                          >
                            {children}
                          </code>
                        ) : (
                          <div className="relative my-2 rounded-xl bg-gray-900 text-gray-100 p-3.5 overflow-x-auto font-mono text-xs">
                            <code className="block">{children}</code>
                          </div>
                        );
                      },
                      p({ children }) {
                        return <div className="mb-2.5 last:mb-0 leading-relaxed">{children}</div>;
                      },
                      ul({ children }) {
                        return <ul className="list-disc pl-5 mb-2.5 space-y-1">{children}</ul>;
                      },
                      ol({ children }) {
                        return <ol className="list-decimal pl-5 mb-2.5 space-y-1">{children}</ol>;
                      },
                      table({ children }) {
                        return (
                          <div className="overflow-x-auto my-3">
                            <table className="min-w-full divide-y divide-gray-200 border border-gray-200 text-xs">
                              {children}
                            </table>
                          </div>
                        );
                      },
                      th({ children }) {
                        return (
                          <th className="bg-gray-100 px-3 py-2 text-left font-semibold text-gray-700">
                            {children}
                          </th>
                        );
                      },
                      td({ children }) {
                        return <td className="px-3 py-2 border-t border-gray-100">{children}</td>;
                      },
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{msg.content}</div>
              )}

              {/* Footer actions for assistant message */}
              {isAssistant && (
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-xs text-gray-400">
                  <span className="text-[10px]">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="p-1 rounded-md hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                      title="复制完整回复"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-green-600">已复制</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>复制</span>
                        </>
                      )}
                    </button>

                    {isLastAssistant && (
                      <button
                        onClick={onRegenerate}
                        disabled={isLoading}
                        className="p-1 rounded-md hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                        title="重新生成"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
                        <span>重新回答</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar */}
            {!isAssistant && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-400 to-amber-500 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                我
              </div>
            )}
          </div>
        );
      })}

      {/* Loading Skeleton Indicator */}
      {isLoading && (
        <div className="flex items-start gap-3 animate-pulse">
          <RobotAvatar size="sm" state="thinking" />
          <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-xs p-4 shadow-2xs max-w-[70%] space-y-2">
            <div className="flex items-center space-x-2 text-xs text-orange-600 font-medium">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>AI正在分析并生成落地方案...</span>
            </div>
            <div className="h-3.5 bg-gray-100 rounded-full w-48"></div>
            <div className="h-3.5 bg-gray-100 rounded-full w-64"></div>
            <div className="h-3.5 bg-gray-100 rounded-full w-36"></div>
          </div>
        </div>
      )}

      <div ref={scrollEndRef} />
    </div>
  );
};
