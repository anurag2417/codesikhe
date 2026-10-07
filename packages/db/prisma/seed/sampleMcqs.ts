import { prisma } from '../../src/index.js';

interface McqSeed {
    code: string;
    questionMd: string;
    type: 'SINGLE' | 'MULTI';
    options: { id: string; text: string }[];
    correctOptionIds: string[];
    explanationMd: string;
    hints: string[];
}

const MCQS: McqSeed[] = [
    {
        code: 'Q10001',
        questionMd: 'Which keyword defines a function in Python?',
        type: 'SINGLE',
        options: [
            { id: 'a', text: 'func' },
            { id: 'b', text: 'def' },
            { id: 'c', text: 'function' },
            { id: 'd', text: 'lambda' },
        ],
        correctOptionIds: ['b'],
        explanationMd: '`def` is the keyword used to define a named function in Python.',
        hints: ['It is three letters long.'],
    },
    {
        code: 'Q10002',
        questionMd: 'Which of these are valid Python data types? (select all that apply)',
        type: 'MULTI',
        options: [
            { id: 'a', text: 'list' },
            { id: 'b', text: 'tuple' },
            { id: 'c', text: 'arraylist' },
            { id: 'd', text: 'dict' },
        ],
        correctOptionIds: ['a', 'b', 'd'],
        explanationMd: '`list`, `tuple`, and `dict` are built-in. `arraylist` is a Java class.',
        hints: ['Three of the four are built-in.'],
    },
    {
        code: 'Q10003',
        questionMd: 'What is the result of `len("hello")` in Python?',
        type: 'SINGLE',
        options: [
            { id: 'a', text: '4' },
            { id: 'b', text: '5' },
            { id: 'c', text: '6' },
            { id: 'd', text: 'Error' },
        ],
        correctOptionIds: ['b'],
        explanationMd: 'The string "hello" has 5 characters.',
        hints: ['Count the letters.'],
    },
];

export async function seedSampleMcqs(): Promise<string[]> {
    const mcqIds: string[] = [];

    for (const m of MCQS) {
        const mcq = await prisma.mcq.upsert({
            where: { code: m.code },
            update: {},
            create: {
                code: m.code,
                questionMd: m.questionMd,
                type: m.type,
                options: m.options,
                correctOptionIds: m.correctOptionIds,
                explanationMd: m.explanationMd,
                hints: m.hints,
                status: 'PUBLISHED',
            },
        });
        mcqIds.push(mcq.id);
    }

    return mcqIds;
}
