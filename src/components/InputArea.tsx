import React, { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from "react";
import {
  Paperclip,
  ChevronDown,
  Send,
  X,
  Sparkles,
  Brain,
  Eye,
  FileText,
  FileCode,
  FileSpreadsheet,
  File,
  Image as ImageIcon,
} from "lucide-react";
import { AssistantMode, AttachmentItem } from "../types";

interface InputAreaProps {
  onSendMessage: (
    text: string,
    mode: AssistantMode,
    attachments?: AttachmentItem[]
  ) => void;
  isLoading: boolean;
  selectedMode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
}

export const InputArea: React.FC<InputAreaProps> = ({
  onSendMessage,
  isLoading,
  selectedMode,
  onModeChange,
}) => {
  const [inputText, setInputText] = useState("");
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modeMenuRef = useRef<HTMLDivElement>(null);
  const predictionRef = useRef<HTMLDivElement>(null);

  // Auto-close mode dropdown & predictions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isModeMenuOpen &&
        modeMenuRef.current &&
        !modeMenuRef.current.contains(event.target as Node)
      ) {
        setIsModeMenuOpen(false);
      }
      if (
        predictionRef.current &&
        !predictionRef.current.contains(event.target as Node)
      ) {
        setShowPredictions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isModeMenuOpen]);

  // Comprehensive prediction database & rule generator
  const getPredictions = (text: string): string[] => {
    const trimmed = text.trim().toLowerCase();
    if (!trimmed) return [];

    const dictionary: { keywords: string[]; items: string[] }[] = [
      {
        keywords: ["生成", "生", "成"],
        items: [
          "生成图片",
          "生成视频",
          "生成工业相机选型报告",
          "生成MVS SDK采图代码",
          "生成视觉方案对比表格",
        ],
      },
      {
        keywords: ["图", "图片"],
        items: [
          "生成图片",
          "生成工业缺陷标注示意图",
          "诊断当前上传图片的聚焦质量",
        ],
      },
      {
        keywords: ["视", "视频"],
        items: [
          "生成视频",
          "生成流水线视觉检测演示视频",
          "生成相机硬触发调试操作过程视频",
        ],
      },
      {
        keywords: ["相机", "相", "机"],
        items: [
          "相机曝光与增益参数调优建议",
          "相机硬触发与PLC接线原理图",
          "相机GigE网卡巨帧与丢帧排查",
          "相机镜头焦距与工作距离计算",
        ],
      },
      {
        keywords: ["mvs", "sdk"],
        items: [
          "MVS客户端提示设备被占用解决方法",
          "MVS SDK C++ 触发回调取图代码",
          "MVS SDK Python图像格式转换",
        ],
      },
      {
        keywords: ["选型", "选", "型"],
        items: [
          "选型面阵相机与镜头光学匹配",
          "选型光源颜色与材质反射指南",
          "选型工控机与采集卡硬件推荐",
        ],
      },
      {
        keywords: ["代码", "代", "码"],
        items: [
          "代码实现MVS SDK连续抓拍",
          "代码实现OpenCV图像轮廓检测",
          "代码实现Halcon边缘提取与定位",
        ],
      },
      {
        keywords: ["触发", "硬触发", "软触发"],
        items: [
          "硬触发信号与光耦隔离接线",
          "软触发与帧率匹配调优",
          "触发延时与频闪灯同步配置",
        ],
      },
    ];

    const matchedItems = new Set<string>();

    dictionary.forEach((entry) => {
      if (entry.keywords.some((k) => trimmed.includes(k) || k.includes(trimmed))) {
        entry.items.forEach((item) => matchedItems.add(item));
      }
    });

    // Fallback dynamic generation if no exact dictionary rule hit
    if (matchedItems.size === 0) {
      matchedItems.add(`${text} 选型指南`);
      matchedItems.add(`${text} 代码实现`);
      matchedItems.add(`${text} 常见问题排查`);
      matchedItems.add(`${text} 参数配置方法`);
    }

    return Array.from(matchedItems).slice(0, 5);
  };

  const predictions = getPredictions(inputText);

  const applyPrediction = (predictionText: string) => {
    setInputText(predictionText);
    setShowPredictions(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  };

  const modeOptions: {
    mode: AssistantMode;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      mode: "快速模式",
      label: "快速模式",
      desc: "精准高效，快速解答各类工业视觉与通用问题",
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
    },
    {
      mode: "深度推理",
      label: "深度推理",
      desc: "深度逻辑分析，提供系统的方案比选与架构拆解",
      icon: <Brain className="w-4 h-4 text-purple-500" />,
    },
    {
      mode: "视觉专家",
      label: "视觉专家",
      desc: "聚焦光学选型、MVS SDK开发与图像诊断",
      icon: <Eye className="w-4 h-4 text-blue-500" />,
    },
  ];

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: AttachmentItem["type"]) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-4 h-4 text-amber-500" />;
      case "pdf":
        return <FileText className="w-4 h-4 text-rose-500" />;
      case "document":
        return <FileText className="w-4 h-4 text-blue-500" />;
      case "code":
        return <FileCode className="w-4 h-4 text-purple-500" />;
      case "spreadsheet":
        return <FileSpreadsheet className="w-4 h-4 text-emerald-500" />;
      default:
        return <File className="w-4 h-4 text-gray-500" />;
    }
  };

  const handleSend = () => {
    if ((!inputText.trim() && attachments.length === 0) || isLoading) return;
    onSendMessage(inputText, selectedMode, attachments);
    setInputText("");
    setAttachments([]);
    setShowPredictions(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else if (e.key === "Tab" && predictions.length > 0 && showPredictions) {
      e.preventDefault();
      applyPrediction(predictions[0]);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: AttachmentItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      let itemType: AttachmentItem["type"] = "file";

      if (file.type.startsWith("image/")) {
        itemType = "image";
      } else if (ext === "pdf") {
        itemType = "pdf";
      } else if (["doc", "docx", "txt", "md", "rtf"].includes(ext)) {
        itemType = "document";
      } else if (
        ["json", "js", "ts", "py", "cpp", "c", "h", "xml", "yaml", "yml", "cs", "java", "html", "css"].includes(ext)
      ) {
        itemType = "code";
      } else if (["csv", "xlsx", "xls"].includes(ext)) {
        itemType = "spreadsheet";
      }

      await new Promise<void>((resolve) => {
        const reader = new FileReader();

        if (itemType === "image") {
          reader.onload = () => {
            const res = reader.result as string;
            newAttachments.push({
              id: `${Date.now()}-${Math.random()}`,
              name: file.name,
              type: "image",
              size: file.size,
              mimeType: file.type || "image/png",
              data: res.split(",")[1] || "",
              previewUrl: res,
            });
            resolve();
          };
          reader.readAsDataURL(file);
        } else if (["document", "code"].includes(itemType) && file.size < 2 * 1024 * 1024) {
          reader.onload = () => {
            const textContent = reader.result as string;
            newAttachments.push({
              id: `${Date.now()}-${Math.random()}`,
              name: file.name,
              type: itemType,
              size: file.size,
              mimeType: file.type || "text/plain",
              data: btoa(unescape(encodeURIComponent(textContent.slice(0, 10000)))),
              textContent: textContent,
            });
            resolve();
          };
          reader.readAsText(file);
        } else {
          reader.onload = () => {
            const res = reader.result as string;
            newAttachments.push({
              id: `${Date.now()}-${Math.random()}`,
              name: file.name,
              type: itemType,
              size: file.size,
              mimeType: file.type || "application/octet-stream",
              data: res.split(",")[1] || "",
            });
            resolve();
          };
          reader.readAsDataURL(file);
        }
      });
    }

    setAttachments((prev) => [...prev, ...newAttachments].slice(0, 5));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleTextareaInput = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInputText(val);
    setShowPredictions(val.trim().length > 0);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-3 pt-1 select-none relative">
      {/* Floating Auto-Prediction Suggestions Popup */}
      {showPredictions && predictions.length > 0 && (
        <div
          ref={predictionRef}
          className="absolute bottom-full left-4 right-4 mb-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-orange-200 p-2 z-40 animate-fadeIn"
        >
          <div className="flex items-center justify-between px-2.5 py-1 mb-1 text-[11px] font-semibold text-orange-600 border-b border-gray-100">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>预测建议指令：</span>
            </div>
            <span className="text-gray-400 font-normal text-[10px]">按 Tab 快速补全</span>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1">
            {predictions.map((pText, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPrediction(pText)}
                className="px-3 py-1.5 rounded-xl bg-orange-50/80 hover:bg-orange-100 text-gray-800 hover:text-orange-900 text-xs transition-colors border border-orange-200/60 cursor-pointer flex items-center space-x-1"
              >
                <span>{pText}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box Outer Container with Pure Gradient Border (no background fill) */}
      <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 shadow-2xs hover:shadow-xs focus-within:shadow-md transition-all">
        {/* Inner Pure White Container */}
        <div className="w-full h-full bg-white rounded-[14px] p-3 flex flex-col">
          {/* Attachment List Preview Chips */}
          {attachments.length > 0 && (
            <div className="mb-2 px-1 pt-1 flex flex-wrap gap-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center space-x-2 bg-orange-50/90 border border-orange-200/90 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 shadow-2xs max-w-xs"
                >
                  {att.type === "image" && att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="w-7 h-7 object-cover rounded-md border border-orange-200 shrink-0"
                    />
                  ) : (
                    <div className="p-1.5 bg-white rounded-lg shadow-2xs shrink-0">
                      {getFileIcon(att.type)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 truncate text-[11px] leading-tight">
                      {att.name}
                    </p>
                    {att.size && (
                      <p className="text-[10px] text-gray-400 leading-none">
                        {formatFileSize(att.size)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att.id)}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Text Input Area */}
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (inputText.trim().length > 0) setShowPredictions(true);
            }}
            placeholder="请输入您的指令或问题..."
            rows={2}
            className="w-full resize-none bg-transparent px-1 text-sm text-gray-800 placeholder-gray-400 focus:outline-hidden min-h-[42px] max-h-[160px] leading-relaxed font-normal"
          />

          {/* Controls Row */}
          <div className="flex items-center justify-between pt-2 mt-1">
            {/* Left Controls */}
            <div className="flex items-center space-x-2 relative">
              {/* Hidden File Input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.md,.json,.js,.ts,.py,.cpp,.c,.h,.csv,.xlsx,.xls,.log,.xml,.yaml,.yml"
                className="hidden"
              />

              {/* Upload Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="上传附件（支持图片/文档/代码/表格/日志）"
                className="p-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-center"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Mode Dropdown Selector */}
              <div ref={modeMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsModeMenuOpen(!isModeMenuOpen)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-800 text-xs font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span>{selectedMode}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {/* Mode Dropdown Menu */}
                {isModeMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-30 animate-fadeIn">
                    <div className="text-[10px] font-bold text-gray-400 px-2 py-1 uppercase tracking-wider">
                      模式切换
                    </div>
                    {modeOptions.map((opt) => (
                      <button
                        key={opt.mode}
                        onClick={() => {
                          onModeChange(opt.mode);
                          setIsModeMenuOpen(false);
                        }}
                        className={`w-full flex items-start space-x-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                          selectedMode === opt.mode
                            ? "bg-orange-50 text-orange-900 font-medium"
                            : "hover:bg-gray-50 text-gray-700"
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">{opt.icon}</div>
                        <div>
                          <div className="font-semibold text-gray-800">{opt.label}</div>
                          <div className="text-[11px] text-gray-500 leading-tight">
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={(!inputText.trim() && attachments.length === 0) || isLoading}
              className={`w-9 h-9 rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0 ${
                (inputText.trim() || attachments.length > 0) && !isLoading
                  ? "bg-[#f59e6c] hover:bg-[#f38a50] text-white shadow-2xs transform active:scale-95"
                  : "bg-[#f8cbb0] text-white cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4 fill-current stroke-none" />
            </button>
          </div>
        </div>
      </div>

      {/* Disclaimer Footer */}
      <p className="text-[11px] text-gray-400 text-center mt-2 tracking-wide select-none">
        内容由AI生成，无法保证完全准确，仅供参考
      </p>
    </div>
  );
};

