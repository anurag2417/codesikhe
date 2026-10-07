import { prisma } from '../../src/index.js';

interface ProblemSeed {
    code: string;
    slug: string;
    title: string;
    statementMd: string;
    examples: { input: string; output: string; explanation?: string }[];
    difficultyRating: number;
    tags: string[];
    starterCode: { PYTHON: string; RUBY: string };
    hints: string[];
    solutionMd: string;
    referenceSolution: { PYTHON: string; RUBY: string };
    testCases: { input: string; expectedOutput: string; isSample: boolean }[];
}

const PROBLEMS: ProblemSeed[] = [
    {
        code: 'P10001',
        slug: 'hello-world',
        title: 'Hello, World!',
        statementMd: `Print the classic greeting.

## Input

No input.

## Output

Print exactly:

\`\`\`
Hello, World!
\`\`\``,
        examples: [{ input: '', output: 'Hello, World!\n' }],
        difficultyRating: 1,
        tags: ['basics', 'output'],
        starterCode: {
            PYTHON: '# Print the greeting\n',
            RUBY: '# Print the greeting\n',
        },
        hints: ['In Python, use print(). In Ruby, use puts.'],
        solutionMd: `The simplest possible program: one print statement.`,
        referenceSolution: {
            PYTHON: 'print("Hello, World!")',
            RUBY: 'puts "Hello, World!"',
        },
        testCases: [{ input: '', expectedOutput: 'Hello, World!\n', isSample: true }],
    },
    {
        code: 'P10002',
        slug: 'sum-two-numbers',
        title: 'Sum of Two Numbers',
        statementMd: `Read two integers on separate lines and print their sum.

## Input

Two lines, each containing one integer.

## Output

A single line containing their sum.`,
        examples: [
            { input: '3\n5\n', output: '8\n' },
            { input: '-2\n7\n', output: '5\n' },
        ],
        difficultyRating: 2,
        tags: ['basics', 'arithmetic', 'input'],
        starterCode: {
            PYTHON: 'a = int(input())\nb = int(input())\n# print the sum\n',
            RUBY: 'a = gets.to_i\nb = gets.to_i\n# puts the sum\n',
        },
        hints: [
            'Python: int(input()) reads an integer from one line.',
            'Ruby: gets.to_i reads an integer from one line.',
        ],
        solutionMd: `Read both numbers, add them, and print the result.`,
        referenceSolution: {
            PYTHON: 'a = int(input())\nb = int(input())\nprint(a + b)',
            RUBY: 'a = gets.to_i\nb = gets.to_i\nputs a + b',
        },
        testCases: [
            { input: '3\n5\n', expectedOutput: '8\n', isSample: true },
            { input: '-2\n7\n', expectedOutput: '5\n', isSample: true },
            { input: '0\n0\n', expectedOutput: '0\n', isSample: false },
            { input: '1000000\n2000000\n', expectedOutput: '3000000\n', isSample: false },
            { input: '-100\n-250\n', expectedOutput: '-350\n', isSample: false },
        ],
    },
    {
        code: 'P10003',
        slug: 'even-or-odd',
        title: 'Even or Odd',
        statementMd: `Read an integer and print \`even\` if it is even, otherwise print \`odd\`.`,
        examples: [
            { input: '4\n', output: 'even\n' },
            { input: '7\n', output: 'odd\n' },
        ],
        difficultyRating: 2,
        tags: ['basics', 'conditionals'],
        starterCode: {
            PYTHON: 'n = int(input())\n# your code here\n',
            RUBY: 'n = gets.to_i\n# your code here\n',
        },
        hints: ['Use the modulo operator: n % 2 equals 0 for even numbers.'],
        solutionMd: `Check whether the remainder when divided by 2 is zero.`,
        referenceSolution: {
            PYTHON: 'n = int(input())\nprint("even" if n % 2 == 0 else "odd")',
            RUBY: 'n = gets.to_i\nputs n % 2 == 0 ? "even" : "odd"',
        },
        testCases: [
            { input: '4\n', expectedOutput: 'even\n', isSample: true },
            { input: '7\n', expectedOutput: 'odd\n', isSample: true },
            { input: '0\n', expectedOutput: 'even\n', isSample: false },
            { input: '-3\n', expectedOutput: 'odd\n', isSample: false },
            { input: '1000000\n', expectedOutput: 'even\n', isSample: false },
        ],
    },
];

export async function seedSampleProblems(): Promise<string[]> {
    const problemIds: string[] = [];

    for (const p of PROBLEMS) {
        const problem = await prisma.problem.upsert({
            where: { code: p.code },
            update: {},
            create: {
                code: p.code,
                slug: p.slug,
                title: p.title,
                statementMd: p.statementMd,
                examples: p.examples,
                difficultyRating: p.difficultyRating,
                tags: p.tags,
                executionMode: 'STDIN_STDOUT',
                timeLimitMs: 5000,
                supportedLanguages: ['PYTHON', 'RUBY'],
                starterCode: p.starterCode,
                hints: p.hints,
                solutionMd: p.solutionMd,
                referenceSolution: p.referenceSolution,
                status: 'PUBLISHED',
            },
        });

        // Test cases have no natural unique key; wipe and recreate per problem.
        await prisma.testCase.deleteMany({ where: { problemId: problem.id } });
        await prisma.testCase.createMany({
            data: p.testCases.map((tc, i) => ({
                problemId: problem.id,
                input: tc.input,
                expectedOutput: tc.expectedOutput,
                isSample: tc.isSample,
                orderIndex: i,
            })),
        });

        problemIds.push(problem.id);
    }

    return problemIds;
}
