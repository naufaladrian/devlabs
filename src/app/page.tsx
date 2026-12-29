import { ShieldCheck } from "lucide-react";
import { toolRegistry } from "@/app/_config/tool-registry";
import { ToolLibrary } from "@/modules/workspace/tool-library";
import { WorkspaceIntro } from "@/modules/workspace/workspace-intro";

export const metadata = { title: "Overview · DevLab" };

export default function Home() {
  return (
    <>
      <WorkspaceIntro />
      <ToolLibrary tools={toolRegistry} />
      <aside className="tool-panel mt-6 flex items-start md:items-center gap-[15px] px-5 py-[18px]">
        <span className="rounded-lg border border-hairline p-2.5">
          <ShieldCheck aria-hidden size={18} strokeWidth={1.6} />
        </span>
        <div>
          <b className="text-[13px]">Private by design</b>
          <p className="mt-0.5 text-xs leading-[1.55] text-foreground-muted">
            Your inputs stay in this browser. No accounts, uploads, or saved
            history.
          </p>
        </div>
      </aside>
    </>
  );
}
