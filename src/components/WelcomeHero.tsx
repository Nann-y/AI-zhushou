import React from "react";
import { RobotAvatar } from "./RobotAvatar";
import { ChevronRight } from "lucide-react";
import { PresetQuestion } from "../types";

interface WelcomeHeroProps {
  presetQuestions: PresetQuestion[];
  onSelectPreset: (prompt: string) => void;
  isLoading?: boolean;
}

export const WelcomeHero: React.FC<WelcomeHeroProps> = ({
  presetQuestions,
  onSelectPreset,
  isLoading = false,
}) => {
  const defaultPills = [
    { title: "怎样使用AI助手？", prompt: "请介绍一下AI智能助手的核心功能、如何问答以及技巧。" },
    { title: "怎样学习使用MVS？", prompt: "请详细讲解MVS工业机器视觉客户端软件的学习路线和核心配置。" },
    { title: "怎样搭建方案？", prompt: "机器视觉选型方案搭建的完整流程是怎样的？包含相机、镜头、光源与工控机。" },
    { title: "机器视觉领域相关教程有哪些？", prompt: "请推荐机器视觉领域（Halcon、OpenCV、MVS SDK、深度学习 defect detection）的优质教程与学习资源。" },
    { title: "怎么安装相机？", prompt: "请提供工业相机（GigE/USB3.0）硬件物理安装与连线排错指南。" },
  ];

  const pillsToDisplay = presetQuestions.length >= 5 ? presetQuestions : defaultPills;

  return (
    <div className="flex flex-col items-center justify-center text-center px-4 sm:px-6 py-6 sm:py-10 max-w-2xl mx-auto space-y-6 animate-fadeIn my-auto">
      {/* Robot Avatar */}
      <RobotAvatar size="lg" state={isLoading ? "thinking" : "default"} className="my-1" />

      {/* Main Greeting */}
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          您好！ 我是AI智能助手
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto leading-relaxed font-normal">
          能够帮您解决机器视觉产品领域(工业相机、工控机等)的问题，输出专业可落地的方案。
        </p>
      </div>

      {/* Bottom Horizontal Pills Grid (Matching screenshot layout) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-xl pt-4">
        {pillsToDisplay.map((item, index) => (
          <button
            key={index}
            onClick={() => onSelectPreset(item.prompt)}
            className="group flex items-center space-x-1.5 px-4 py-2 bg-white/90 hover:bg-orange-50/70 border border-gray-200/80 hover:border-orange-300 rounded-2xl shadow-2xs transition-all duration-200 text-xs sm:text-sm text-gray-700 hover:text-orange-600 cursor-pointer"
          >
            <span>{item.title}</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

