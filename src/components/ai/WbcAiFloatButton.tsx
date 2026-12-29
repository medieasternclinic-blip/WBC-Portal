import { Sparkles } from 'lucide-react';

interface WbcAiFloatButtonProps {
  onClick: () => void;
  inline?: boolean;
}

/**
 * Compact Navy & Gold floating trigger for the 5 Central WBC AI Agents.
 * Matches the existing WbcChatFloatButton visual language.
 */
export function WbcAiFloatButton({ onClick, inline = false }: WbcAiFloatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open WBC AI Agents Ecosystem"
      className={`${
        inline ? 'relative' : 'wbc-wa-float fixed bottom-5 right-[182px] sm:right-[200px] z-40'
      } group flex flex-col items-center gap-1.5 select-none transition-transform duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95 focus-visible:outline-none cursor-pointer notranslate`}
    >
      <span className="relative flex items-center justify-center rounded-full w-[58px] h-[58px] sm:w-[68px] sm:h-[68px]">
        <span
          className="animate-wa-ring absolute inset-0 rounded-full bg-[#c59b38]/35 pointer-events-none"
          aria-hidden="true"
        />
        <span className="relative flex items-center justify-center w-full h-full rounded-full p-[2.5px] bg-gradient-to-br from-[#ebd189] via-[#c59b38] to-[#8f6a14] shadow-[0_12px_28px_rgba(5,15,30,0.65)]">
          <span className="relative flex flex-col items-center justify-center w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_22%,#142c52_0%,#0a1b34_58%,#050f1e_100%)] text-[#ebd189] overflow-hidden">
            <span
              className="absolute top-[2px] left-[16%] right-[16%] h-[34%] rounded-full bg-gradient-to-b from-white/25 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <Sparkles className="relative z-10 w-5 h-5 sm:w-6 sm:h-6 text-[#ebd189] drop-shadow-[0_1px_6px_rgba(235,209,137,0.55)]" />
            <span className="relative z-10 text-[9px] sm:text-[10px] font-bold tracking-wider text-white leading-none mt-0.5">
              AI
            </span>
          </span>
        </span>
      </span>
      <span className="px-2.5 py-0.5 rounded-full bg-[#050f1e]/95 text-[#ebd189] text-[10px] sm:text-[11px] font-bold tracking-wide leading-tight shadow-[0_6px_16px_rgba(5,15,30,0.45)] border-[1.5px] border-[#c59b38] whitespace-nowrap group-hover:bg-[#c59b38] group-hover:text-[#050f1e] transition-colors duration-200">
        WBC AI Agents
      </span>
    </button>
  );
}
