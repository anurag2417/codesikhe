interface Example {
    input: string;
    output: string;
    explanation?: string;
}

interface Props {
    example: Example;
    index: number;
}

export function ExampleBlock({ example, index }: Props) {
    return (
        <div className="space-y-2 rounded-md border border-border p-3">
            <p className="text-xs font-medium text-muted-foreground">Example {index + 1}</p>
            <div className="space-y-1 font-mono text-sm">
                <div>
                    <span className="text-muted-foreground">Input: </span>
                    <span className="whitespace-pre-wrap">{example.input || '(none)'}</span>
                </div>
                <div>
                    <span className="text-muted-foreground">Output: </span>
                    <span className="whitespace-pre-wrap">{example.output}</span>
                </div>
                {example.explanation ? (
                    <div className="pt-1 text-muted-foreground not-italic">
                        <span className="font-sans">Explanation: </span>
                        <span className="font-sans whitespace-pre-wrap">{example.explanation}</span>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
