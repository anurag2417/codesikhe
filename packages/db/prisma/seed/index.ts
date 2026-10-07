import { prisma } from '../../src/index.js';
import { resetContent } from './reset.js';
import { ensureCounters } from './counters.js';
import { seedSampleRoadmap } from './sampleRoadmap.js';
import { seedSampleProblems } from './sampleProblems.js';
import { seedSampleMcqs } from './sampleMcqs.js';
import { seedSampleModules } from './sampleModules.js';

async function main(): Promise<void> {
    const started = Date.now();
    console.info('[seed] Starting...');

    const isReset = process.argv.includes('--reset');
    if (isReset) {
        await resetContent();
    }

    const roadmapSeed = await seedSampleRoadmap();
    const problemIds = await seedSampleProblems();
    const mcqIds = await seedSampleMcqs();

    await seedSampleModules({
        courseIds: roadmapSeed.courseIds,
        problemIds,
        mcqIds,
    });

    await ensureCounters({
        ROADMAP: 1001,
        COURSE: 1003,
        PROBLEM: 10000 + problemIds.length,
        MCQ: 10000 + mcqIds.length,
        SKILL_TEST: 1000,
    });

    const elapsed = Date.now() - started;
    console.info(`[seed] Done in ${elapsed}ms`);
}

main()
    .catch((err) => {
        console.error('[seed] Failed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
