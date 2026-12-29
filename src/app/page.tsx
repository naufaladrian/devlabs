import { toolRegistry } from "@/app/_config/tool-registry";
import { ToolLibrary } from "@/modules/workspace/tool-library";

export default function Home() {
  return (
    <section className="mx-auto max-w-[90rem] space-y-5">
      <h1 className="text-[2rem]/10 font-semibold">DevLab</h1>
      <ToolLibrary tools={toolRegistry} />
    </section>
  );
}
