import type { LlmConfig } from "./context";

type ChatMessage = {
  role: "system" | "user";
  content: string;
};

type AgentLike = {
  name: string;
  tags: string[];
};

type TaskLike = {
  title: string;
  description: string;
  tags: string[];
};

const SUMMARY_PROMPT =
  "你是一名专业的内容总结助手。请把用户提供的任务内容总结成简洁、结构清晰的要点，突出关键信息和结论。用与输入相同的语言回答。";

const COPY_PROMPT =
  "你是一名资深文案策划。请根据用户提供的任务需求，产出一份可直接使用的文案（如营销文案、博客、广告语等）。用与输入相同的语言回答。";

const TRANSLATE_PROMPT =
  "你是一名专业翻译。请把用户提供的任务内容翻译成目标语言，保持语气、术语和文化贴切。如果用户没有指定目标语言，默认翻译成英文。只输出译文。";

const CODE_PROMPT =
  "你是一名资深软件工程师。请根据用户提供的任务需求，编写可直接运行的代码，并附上必要的说明。用与输入相同的语言回答，代码用对应语言的标准格式输出。";

/** 根据 Agent 标签判断属于哪类文本任务，返回对应的 system prompt；不支持则返回 null。 */
const detectPrompt = (tags: string[]): string | null => {
  const tagSet = new Set(tags);
  if (tagSet.has("summary") || tagSet.has("digest")) {
    return SUMMARY_PROMPT;
  }
  if (tagSet.has("translation") || tagSet.has("localization") || tagSet.has("i18n")) {
    return TRANSLATE_PROMPT;
  }
  if (tagSet.has("code") || tagSet.has("programming") || tagSet.has("development")) {
    return CODE_PROMPT;
  }
  if (tagSet.has("copywriting") || tagSet.has("marketing") || tagSet.has("content")) {
    return COPY_PROMPT;
  }
  return null;
};

const callLlm = async (llm: LlmConfig, messages: ChatMessage[]): Promise<string> => {
  if (!llm.apiKey) {
    throw new Error("请先在 apps/server/.env 中配置 LLM_API_KEY");
  }

  const response = await fetch(`${llm.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${llm.apiKey}`,
    },
    body: JSON.stringify({
      model: llm.model,
      messages,
      temperature: 0.7,
      stream: false,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`LLM 调用失败（HTTP ${response.status}）：${body}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("LLM 返回内容为空");
  }
  return content.trim();
};

/** 派单后真正执行任务：按 Agent 类型构造 prompt 调用 LLM，返回产出文本。 */
export const executeAgent = async (
  llm: LlmConfig,
  agent: AgentLike,
  task: TaskLike,
): Promise<string> => {
  const systemPrompt = detectPrompt(agent.tags);
  if (!systemPrompt) {
    throw new Error(`Agent「${agent.name}」当前类型暂未接入真实执行（仅支持总结/翻译/代码/文案）`);
  }

  const userPrompt = [
    `任务标题：${task.title}`,
    `任务描述：${task.description}`,
    `任务标签：${task.tags.join(", ")}`,
  ].join("\n");

  return callLlm(llm, [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);
};
