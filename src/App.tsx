import { useState } from "react";
import { Select } from "./components/select/Select";
import type { Option } from "./components/select/Select";

function App() {
  const [selectedModel, setSelectedModel] = useState("gpt-4");

  const modelOptions: Option[] = [
    { value: "gpt-4", label: "OpenAI/GPT-4" },
    { value: "gpt-3.5", label: "OpenAI/GPT-3.5" },
    { value: "claude-3", label: "Anthropic/Claude 3" },
    { value: "gemini-1.5", label: "Google/Gemini 1.5" },
    { value: "llama-3", label: "Meta/Llama 3" },
  ];

  return (
    <div className="w-full min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center p-6 box-border">
      <div className="w-full max-w-[816px] flex flex-col gap-4">
        <h1 className="text-2xl font-bold font-roboto">Chọn loại model AI (LLM)</h1>
        <Select
          label="Chọn loại model AI (LLM)"
          options={modelOptions}
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          placeholder="Chọn loại model AI..."
          required
        />

        <div className="text-sm font-roboto text-[#858585] mt-2">
          Model đang được chọn: <code className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-mono">{selectedModel}</code>
        </div>
      </div>
    </div>
  );
}

export default App;
