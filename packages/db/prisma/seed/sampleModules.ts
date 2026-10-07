import { prisma } from '../../src/index.js';

interface SeedContext {
    /** [learn, practice, skillTest] — the three course ids from sampleRoadmap. */
    courseIds: [string, string, string];
    problemIds: string[];
    mcqIds: string[];
}

/**
 * Wires problems and MCQs into modules inside each course.
 *
 * Idempotency strategy:
 *   - Modules are looked up by (courseId, orderIndex) and only created if missing.
 *   - Items for each module are wiped and recreated. This is safe because items
 *     have no learner state attached (progress attaches to item.id, but on a
 *     fresh seed there is none; and this seed is only run in development).
 *
 * If you need to preserve learner progress, skip this seed step or run
 * `prisma migrate reset` first (which wipes everything, including users).
 */
export async function seedSampleModules(ctx: SeedContext): Promise<void> {
    const [learnCourseId, practiceCourseId, skillTestCourseId] = ctx.courseIds;

    if (ctx.problemIds.length < 3) {
        throw new Error('sampleModules requires at least 3 problems seeded');
    }
    if (ctx.mcqIds.length < 3) {
        throw new Error('sampleModules requires at least 3 MCQs seeded');
    }

    // -----------------------------------------------------------------------
    // LEARN course — readings + MCQs
    // -----------------------------------------------------------------------

    const learnModule1 = await ensureModule(learnCourseId, 1, {
        title: 'Getting Started with Python',
        description: 'Your first hour with Python. Read, run, and answer a quick check.',
    });

    const learnModule2 = await ensureModule(learnCourseId, 2, {
        title: 'Variables and Input',
        description: 'How to store values and read them from the user.',
    });

    await replaceItems(learnModule1.id, [
        {
            type: 'READING',
            orderIndex: 1,
            groupTitle: null,
            title: 'What is Python?',
            readingMarkdown: `# What is Python?

Python is a **high-level, interpreted programming language** known for its readability.

## Why learn Python?

- It reads like English.
- It runs everywhere — from servers to browsers.
- It is the most common language for data science, automation, and scripting.

## Your first program

\`\`\`python
print("Hello, World!")
\`\`\`

Run it in the editor to the right. You will see:

\`\`\`
Hello, World!
\`\`\`

That is it — you have written your first Python program.
`,
        },
        {
            type: 'MCQ',
            orderIndex: 2,
            groupTitle: null,
            title: 'Python basics check',
            mcqId: ctx.mcqIds[0],
        },
        {
            type: 'MCQ',
            orderIndex: 3,
            groupTitle: null,
            title: 'Built-in types',
            mcqId: ctx.mcqIds[1],
        },
    ]);

    await replaceItems(learnModule2.id, [
        {
            type: 'READING',
            orderIndex: 1,
            groupTitle: null,
            title: 'Variables',
            readingMarkdown: `# Variables

A **variable** is a name that refers to a value.

\`\`\`python
name = "Ada"
age = 36
\`\`\`

You do not need to declare the type — Python figures it out.

## Rules for names

- Letters, digits, and underscores.
- Cannot start with a digit.
- Case-sensitive.

## Reading from the user

\`\`\`python
name = input("What is your name? ")
print("Hello, " + name)
\`\`\`

\`input()\` always returns a **string**. To read a number, wrap it:

\`\`\`python
age = int(input("Age? "))
\`\`\`
`,
        },
        {
            type: 'MCQ',
            orderIndex: 2,
            groupTitle: null,
            title: 'Reading input',
            mcqId: ctx.mcqIds[2],
        },
        {
            type: 'CODING',
            orderIndex: 3,
            groupTitle: null,
            title: 'Practice: Hello, World!',
            problemId: ctx.problemIds[0],
        },
        {
            type: 'CODING',
            orderIndex: 4,
            groupTitle: null,
            title: 'Practice: Sum of Two Numbers',
            problemId: ctx.problemIds[1],
        },
    ]);

    // -----------------------------------------------------------------------
    // PRACTICE course — coding problems only
    // -----------------------------------------------------------------------

    const practiceModule = await ensureModule(practiceCourseId, 1, {
        title: 'Warm-up Problems',
        description: 'Short problems to build muscle memory.',
    });

    await replaceItems(practiceModule.id, [
        {
            type: 'CODING',
            orderIndex: 1,
            groupTitle: 'Basics',
            title: 'Hello, World!',
            problemId: ctx.problemIds[0],
        },
        {
            type: 'CODING',
            orderIndex: 2,
            groupTitle: 'Basics',
            title: 'Sum of Two Numbers',
            problemId: ctx.problemIds[1],
        },
        {
            type: 'CODING',
            orderIndex: 3,
            groupTitle: 'Conditionals',
            title: 'Even or Odd',
            problemId: ctx.problemIds[2],
        },
    ]);

    // -----------------------------------------------------------------------
    // SKILL_TEST course — mixed items, will be wired to a SkillTest in Phase 9
    // -----------------------------------------------------------------------

    const skillTestModule = await ensureModule(skillTestCourseId, 1, {
        title: 'Assessment Overview',
        description: 'What the skill test covers, and how to prepare.',
    });

    await replaceItems(skillTestModule.id, [
        {
            type: 'READING',
            orderIndex: 1,
            groupTitle: null,
            title: 'How the skill test works',
            readingMarkdown: `# Skill Test Overview

This is a **timed assessment**. Once you start, you cannot pause.

- Duration: shown on the intro page.
- Questions: a mix of coding problems and multiple-choice.
- Passing: usually 60% or higher.
- Attempts: you get a limited number of tries.

When you are ready, click **Start Skill Test** on the course page.
`,
        },
        {
            type: 'CODING',
            orderIndex: 2,
            groupTitle: null,
            title: 'Sample: Sum of Two Numbers',
            problemId: ctx.problemIds[1],
        },
    ]);

    console.info(
        `[seed] Modules wired: learn=${learnCourseId.slice(0, 8)}…, ` +
            `practice=${practiceCourseId.slice(0, 8)}…, skillTest=${skillTestCourseId.slice(0, 8)}…`,
    );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface ModuleMeta {
    title: string;
    description: string;
}

async function ensureModule(
    courseId: string,
    orderIndex: number,
    meta: ModuleMeta,
): Promise<{ id: string }> {
    const existing = await prisma.module.findFirst({
        where: { courseId, orderIndex },
        select: { id: true },
    });
    if (existing) return existing;

    const created = await prisma.module.create({
        data: {
            courseId,
            orderIndex,
            title: meta.title,
            description: meta.description,
        },
        select: { id: true },
    });
    return created;
}

interface ItemInput {
    type: 'READING' | 'MCQ' | 'CODING';
    orderIndex: number;
    groupTitle: string | null;
    title: string;
    readingMarkdown?: string;
    problemId?: string;
    mcqId?: string;
}

async function replaceItems(moduleId: string, items: ItemInput[]): Promise<void> {
    // Validate the shape before touching the DB.
    for (const item of items) {
        if (item.type === 'READING' && !item.readingMarkdown) {
            throw new Error(`READING item "${item.title}" has no readingMarkdown`);
        }
        if (item.type === 'MCQ' && !item.mcqId) {
            throw new Error(`MCQ item "${item.title}" has no mcqId`);
        }
        if (item.type === 'CODING' && !item.problemId) {
            throw new Error(`CODING item "${item.title}" has no problemId`);
        }
    }

    await prisma.item.deleteMany({ where: { moduleId } });

    await prisma.item.createMany({
        data: items.map((item) => ({
            moduleId,
            type: item.type,
            orderIndex: item.orderIndex,
            groupTitle: item.groupTitle,
            title: item.title,
            readingMarkdown: item.readingMarkdown ?? null,
            problemId: item.problemId ?? null,
            mcqId: item.mcqId ?? null,
        })),
    });
}
