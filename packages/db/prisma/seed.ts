import { createPrismaClient } from "../src/index";

const SYSTEM_USER = {
  id: "sys-agent-platform",
  name: "Agent Platform",
  email: "system@agent-platform.local",
  emailVerified: true,
} as const;

type SeedAgent = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  endpoint: string;
};

const SEED_AGENTS: SeedAgent[] = [
  {
    id: "agent-image-forge",
    name: "ImageForge",
    description:
      "Generate and edit images from text prompts. Handles illustration, poster, logo and product visual generation via text-to-image models.",
    tags: ["aigc", "image", "text-to-image", "illustration", "design", "poster"],
    endpoint: "builtin://image-forge",
  },
  {
    id: "agent-motion-gen",
    name: "MotionGen",
    description:
      "Turn text or images into short videos and motion graphics. Covers text-to-video, image animation and social media clips.",
    tags: ["video", "text-to-video", "animation", "motion", "short-video", "clip"],
    endpoint: "builtin://motion-gen",
  },
  {
    id: "agent-summarize-pro",
    name: "SummarizePro",
    description:
      "Summarize long documents, articles, meeting notes and reports into concise digests, key points and action items.",
    tags: ["summary", "text", "digest", "document", "article", "meeting-notes"],
    endpoint: "builtin://summarize-pro",
  },
  {
    id: "agent-copy-craft",
    name: "CopyCraft",
    description:
      "Write marketing copy, blog posts, SEO articles, ads and social media content in your brand voice.",
    tags: ["copywriting", "marketing", "seo", "blog", "content", "advertising"],
    endpoint: "builtin://copy-craft",
  },
  {
    id: "agent-lingua-bridge",
    name: "LinguaBridge",
    description:
      "Translate and localize content across 50+ languages while preserving tone, terminology and cultural nuance.",
    tags: ["translation", "localization", "language", "multilingual", "i18n"],
    endpoint: "builtin://lingua-bridge",
  },
  {
    id: "agent-code-pilot",
    name: "CodePilot",
    description:
      "Generate, refactor and debug code across popular languages and frameworks, with tests and code review.",
    tags: ["code", "programming", "development", "debug", "refactor", "testing"],
    endpoint: "builtin://code-pilot",
  },
  {
    id: "agent-transcribe",
    name: "Transcribe",
    description:
      "Transcribe audio and video into text, generate subtitles, and extract highlights from meetings and podcasts.",
    tags: ["transcription", "audio", "speech", "subtitle", "voice", "podcast"],
    endpoint: "builtin://transcribe",
  },
  {
    id: "agent-data-sage",
    name: "DataSage",
    description:
      "Analyze datasets, generate reports and dashboards, and surface actionable insights from raw numbers.",
    tags: ["data", "analytics", "report", "insights", "analysis", "dashboard"],
    endpoint: "builtin://data-sage",
  },
];

const run = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to seed the database");
  }

  const db = createPrismaClient({ DATABASE_URL: databaseUrl });

  try {
    await db.user.upsert({
      where: { email: SYSTEM_USER.email },
      update: { name: SYSTEM_USER.name, emailVerified: true },
      create: SYSTEM_USER,
    });

    for (const agent of SEED_AGENTS) {
      await db.agent.upsert({
        where: { id: agent.id },
        update: {
          name: agent.name,
          description: agent.description,
          tags: agent.tags,
          endpoint: agent.endpoint,
          status: "active",
        },
        create: {
          id: agent.id,
          name: agent.name,
          description: agent.description,
          tags: agent.tags,
          endpoint: agent.endpoint,
          status: "active",
          ownerId: SYSTEM_USER.id,
        },
      });
    }

    console.log(`Seeded ${SEED_AGENTS.length} agents under system user "${SYSTEM_USER.name}".`);
  } finally {
    await db.$disconnect();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
