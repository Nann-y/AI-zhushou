import React, { useState, useEffect, useRef } from "react";
import { Sparkles, MessageSquare, EyeOff, Settings, X, CheckCircle2, RotateCw } from "lucide-react";
import { RobotAvatar, WallDockedAvatar } from "./RobotAvatar";

interface FloatingBallProps {
  isOpen: boolean;
  onOpenAssistant: () => void;
  isLoading: boolean;
  hasUnreadCompletion: boolean;
  onClearUnread: () => void;
  isVisible: boolean;
  onHideBall: () => void;
  onOpenSettings: () => void;
}

export const FloatingBall: React.FC<FloatingBallProps> = ({
  isOpen,
  onOpenAssistant,
  isLoading,
  hasUnreadCompletion,
  onClearUnread,
  isVisible,
  onHideBall,
  onOpenSettings,
}) => {
  // Positioning State (Defaults to bottom right; reloads auto-reset this state)
  const BALL_SIZE = 56;
  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    const defaultX = typeof window !== "undefined" ? window.innerWidth - BALL_SIZE - 24 : 300;
    const defaultY = typeof window !== "undefined" ? window.innerHeight - BALL_SIZE - 32 : 500;
    return { x: Math.max(16, defaultX), y: Math.max(16, defaultY) };
  });

  // Docking & Hover States
  const [isDocked, setIsDocked] = useState<boolean>(false);
  const [dockSide, setDockSide] = useState<"left" | "right">("right");
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Dragging interaction state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });
  const hasMovedRef = useRef<boolean>(false);

  // Right-click Context Menu State
  const [showContextMenu, setShowContextMenu] = useState<boolean>(false);

  // Update initial position on window resize if not dragged
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        if (isDocked && dockSide === "right") {
          return { x: window.innerWidth - BALL_SIZE, y: Math.min(prev.y, window.innerHeight - BALL_SIZE - 10) };
        }
        return {
          x: Math.min(prev.x, window.innerWidth - BALL_SIZE),
          y: Math.min(prev.y, window.innerHeight - BALL_SIZE - 10),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isDocked, dockSide]);

  // Handle Drag Mouse Down
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse click triggers drag
    setIsDragging(true);
    hasMovedRef.current = false;
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };
    setShowContextMenu(false);
  };

  // Global mouse move & mouse up listeners during drag
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;

      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;

      if (Math.hypot(dx, dy) > 4) {
        hasMovedRef.current = true;
      }

      const newX = Math.max(0, Math.min(window.innerWidth - BALL_SIZE, dragStartRef.current.posX + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - BALL_SIZE - 10, dragStartRef.current.posY + dy));

      setPosition({ x: newX, y: newY });

      // If dragged away from the edges, temporarily visually un-dock
      const SNAP_THRESHOLD = 30;
      if (newX > SNAP_THRESHOLD && newX < window.innerWidth - BALL_SIZE - SNAP_THRESHOLD) {
        setIsDocked(false);
      }
    };

    const handleMouseUp = () => {
      if (!isDragging) return;
      setIsDragging(false);

      if (hasMovedRef.current) {
        const screenWidth = window.innerWidth;
        const currentX = position.x;
        const SNAP_THRESHOLD = 40;

        // Snapping logic: Only dock if dropped within SNAP_THRESHOLD of left or right edge
        if (currentX <= SNAP_THRESHOLD) {
          // Dock to Left Edge
          setPosition((prev) => ({ ...prev, x: 0 }));
          setDockSide("left");
          setIsDocked(true);
        } else if (currentX >= screenWidth - BALL_SIZE - SNAP_THRESHOLD) {
          // Dock to Right Edge
          setPosition((prev) => ({ ...prev, x: screenWidth - BALL_SIZE }));
          setDockSide("right");
          setIsDocked(true);
        } else {
          // Dragged out into screen: UN-DOCK / Cancel adsorption!
          setIsDocked(false);
        }
      }
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, position.x]);

  // Handle Right Click
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowContextMenu(true);
  };

  // Handle Ball Click
  const handleBallClick = () => {
    if (hasMovedRef.current) return; // Was dragging, ignore click
    if (hasUnreadCompletion) {
      onClearUnread();
    }
    onOpenAssistant();
  };

  // Hide Ball action
  const handleHideAction = () => {
    setShowContextMenu(false);
    onHideBall();
  };

  if (!isVisible || isOpen) return null;

  // Compute docking slide translation:
  // When docked & not hovered -> hide half body in edge (translateX(28px) or (-28px))
  // When docked & hovered -> automatically slide out into full view!
  let dockTransform = "translate(0px, 0px)";
  if (isDocked && !isDragging) {
    if (!isHovered) {
      dockTransform = dockSide === "right" ? "translateX(28px)" : "translateX(-28px)";
    } else {
      // Hovered while docked: slide out out of edge!
      dockTransform = dockSide === "right" ? "translateX(-6px)" : "translateX(6px)";
    }
  }

  return (
    <>
      {/* Floating Ball Main Container */}
      <div
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: dockTransform,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed z-50 flex flex-col items-center select-none group transition-all duration-300 ease-out ${
          isDragging ? "cursor-grabbing scale-105" : "cursor-grab"
        }`}
      >
        {/* ========================================================= */}
        {/* 1. RUNNING / GENERATING STATE TOOLTIP BUBBLE */}
        {/* ========================================================= */}
        {isLoading && (
          <div className="absolute -top-11 bg-gray-900/95 backdrop-blur-md border border-orange-500/50 text-orange-200 text-xs px-3 py-1.5 rounded-full shadow-2xl flex items-center space-x-2 animate-bounce-slow whitespace-nowrap z-20">
            <RotateCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            <span className="font-medium text-[11px]">AI 正在生成解答方案...</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. TASK COMPLETE UNREAD BUBBLE */}
        {/* ========================================================= */}
        {!isLoading && hasUnreadCompletion && (
          <div
            onClick={handleBallClick}
            className="absolute -top-14 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs px-3.5 py-2 rounded-2xl shadow-xl flex items-center space-x-2 cursor-pointer animate-bounce-slow hover:scale-105 transition-transform border border-amber-300/40 z-30 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
            <div className="flex flex-col">
              <span className="font-bold text-xs leading-none">回答已生成完成！</span>
              <span className="text-[10px] text-amber-100 opacity-90 mt-0.5">点击展开查看详细解答</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClearUnread();
              }}
              className="ml-1 p-0.5 hover:bg-black/20 rounded-full transition-colors"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* MAIN FLOATING BALL BUTTON */}
        {/* ========================================================= */}
        <button
          onMouseDown={handleMouseDown}
          onContextMenu={handleContextMenu}
          onClick={handleBallClick}
          aria-label="打开 AI 智能助手"
          className={`relative flex items-center justify-center w-14 h-14 rounded-full p-[2px] transition-all duration-300 shadow-2xl ${
            isLoading
              ? "bg-gradient-to-r from-amber-400 via-orange-500 to-purple-600 animate-pulse shadow-orange-500/50"
              : "bg-gradient-to-tr from-orange-500 via-amber-400 to-purple-600 hover:shadow-orange-500/40 hover:scale-105 active:scale-95"
          }`}
        >
          {/* Running State Spinning Outer Loader Ring */}
          {isLoading && (
            <span className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-orange-400 via-amber-300 to-purple-500 opacity-80 blur-xs animate-spin" />
          )}

          {/* Unread Complete Pulsing Outer Glow */}
          {!isLoading && hasUnreadCompletion && (
            <span className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 opacity-70 blur-xs animate-ping" />
          )}

          {/* Inner Ball Canvas: Wall-Docked Wall-Climbing Robot vs Normal 3D Ball Avatar */}
          <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden shadow-inner">
            {isDocked ? (
              <WallDockedAvatar
                dockSide={dockSide}
                isLoading={isLoading}
                isHovered={isHovered}
              />
            ) : (
              <RobotAvatar size="sm" className="scale-110" />
            )}

            {/* Unread Notification Badge */}
            {hasUnreadCompletion && !isLoading && (
              <span className="absolute top-1 right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 border-2 border-white items-center justify-center text-[8px] font-bold text-white">
                  1
                </span>
              </span>
            )}
          </div>

          {/* Label Pill on Bottom (hidden when docked unless hovered to keep edge clean) */}
          {(!isDocked || isHovered) && (
            <div className="absolute -bottom-2 bg-gradient-to-r from-gray-900 to-gray-800 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-amber-400/40 flex items-center space-x-0.5 scale-90 whitespace-nowrap animate-fadeIn">
              <MessageSquare className="w-2.5 h-2.5 text-amber-400" />
              <span>{isLoading ? "生成中..." : "AI 助手"}</span>
            </div>
          )}
        </button>

        {/* ========================================================= */}
        {/* RIGHT CLICK CONTEXT MENU */}
        {/* ========================================================= */}
        {showContextMenu && (
          <>
            {/* Backdrop to close menu */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowContextMenu(false)}
              onContextMenu={(e) => {
                e.preventDefault();
                setShowContextMenu(false);
              }}
            />
            <div className="absolute top-14 right-0 z-50 w-52 bg-[#212328] border border-gray-700/80 rounded-xl shadow-2xl p-1.5 text-xs text-gray-200 animate-fadeIn divide-y divide-gray-800/80">
              <div className="px-2.5 py-1.5 font-semibold text-gray-400 text-[11px] flex items-center justify-between">
                <span>AI 助手悬浮球</span>
                <span className="text-[9px] bg-orange-500/20 text-orange-300 px-1.5 py-0.2 rounded border border-orange-500/30">
                  {isDocked ? "已吸附边缘" : "可拖拽/贴边"}
                </span>
              </div>

              <div className="py-1 space-y-0.5">
                <button
                  onClick={() => {
                    setShowContextMenu(false);
                    onOpenAssistant();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-gray-700/60 flex items-center space-x-2 text-gray-200 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>展开 AI 智能助手</span>
                </button>

                <button
                  onClick={handleHideAction}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rose-500/20 hover:text-rose-300 flex items-center space-x-2 text-gray-300 transition-colors cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                  <span>隐藏悬浮球</span>
                </button>
              </div>

              <div className="pt-1">
                <button
                  onClick={() => {
                    setShowContextMenu(false);
                    onOpenSettings();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-gray-700/60 flex items-center space-x-2 text-gray-300 transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-gray-400" />
                  <span>软件系统设置</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};
