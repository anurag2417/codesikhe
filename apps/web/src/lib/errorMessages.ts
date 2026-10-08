import type { RuntimeLanguage } from '@/runtime/runnerClient';

export interface FriendlyError {
    title: string;
    hint?: string;
}

/**
 * Turn a raw Python traceback or Ruby error into a friendly message.
 * Returns null if we don't recognize the error, in which case the UI
 * shows the raw error as-is.
 */
export function friendlyRuntimeError(
    stderr: string,
    language: RuntimeLanguage,
): FriendlyError | null {
    if (!stderr.trim()) return null;

    const s = stderr.toLowerCase();

    // --- Universal patterns ---

    if (/timeout|time limit/i.test(s)) {
        return {
            title: 'Your program took too long to finish.',
            hint: 'Check for infinite loops (for example, a while loop that never ends).',
        };
    }

    // --- Python ---

    if (language === 'PYTHON') {
        if (/eoferror|eof when reading/i.test(s)) {
            return {
                title: 'Your program tried to read input, but no input was provided.',
                hint: 'Add values in the Standard Input box below the editor. One value per line.',
            };
        }

        if (/zerodivisionerror|division by zero/i.test(s)) {
            return {
                title: 'You tried to divide by zero.',
                hint: 'Check that the divisor is not 0 before dividing.',
            };
        }

        if (/nameerror|name .* is not defined/i.test(s)) {
            const match = stderr.match(/name ['"]([^'"]+)['"] is not defined/i);
            const name = match?.[1];
            return {
                title: name
                    ? `You used the name "${name}" but it hasn't been defined.`
                    : 'You used a name that has not been defined.',
                hint: 'Check for typos, and make sure the variable is assigned before you use it.',
            };
        }

        if (/typeerror/i.test(s)) {
            if (/unsupported operand type.*str.*int|can only concatenate str.*int/i.test(s)) {
                return {
                    title: 'You tried to combine text and a number.',
                    hint: 'Use int(...) to convert the input to a number, or use an f-string like f"{name} {age}".',
                };
            }
            return {
                title: 'You used a value in a way Python does not allow.',
                hint: 'Check that your variable types match what the operation expects.',
            };
        }

        if (/valueerror/i.test(s)) {
            if (/invalid literal for int/i.test(s)) {
                return {
                    title: 'You tried to convert text to a number, but the text was not a number.',
                    hint: 'Check the input format — int("abc") will fail.',
                };
            }
            return {
                title: 'A value was not what the operation expected.',
            };
        }

        if (/indexerror|list index out of range/i.test(s)) {
            return {
                title: 'You tried to access a position that does not exist in a list.',
                hint: 'Remember: list indexes start at 0, and the last valid index is len(list) - 1.',
            };
        }

        if (/keyerror/i.test(s)) {
            return {
                title: 'You tried to access a dictionary key that does not exist.',
                hint: 'Use dict.get(key) if the key might be missing.',
            };
        }

        if (/attributeerror/i.test(s)) {
            return {
                title: 'You tried to use a method or property that does not exist.',
                hint: 'Check the spelling and the type of the object.',
            };
        }

        if (/indentationerror|expected an indented block/i.test(s)) {
            return {
                title: 'Your indentation is wrong.',
                hint: 'Python uses indentation (usually 4 spaces) to group code inside blocks.',
            };
        }

        if (/recursionerror|maximum recursion depth/i.test(s)) {
            return {
                title: 'Your function called itself too many times.',
                hint: 'Check for a base case that stops the recursion.',
            };
        }

        if (/modulenotfounderror|no module named/i.test(s)) {
            return {
                title: 'Your code tried to import a module that is not available.',
                hint: 'Only Python standard library modules are available in the browser.',
            };
        }
    }

    // --- Ruby ---

    if (language === 'RUBY') {
        if (/no implicit conversion of nil into string|undefined method .* for nil/i.test(s)) {
            return {
                title: 'Your program tried to read input, but no input was provided.',
                hint: 'Add values in the Standard Input box below the editor. One value per line.',
            };
        }

        if (/nameerror|undefined local variable or method/i.test(s)) {
            const match = stderr.match(/undefined local variable or method ['`"]([^'"`]+)['"`]/i);
            const name = match?.[1];
            return {
                title: name
                    ? `You used "${name}" but it has not been defined.`
                    : 'You used a name that has not been defined.',
                hint: 'Check for typos, and make sure the variable is assigned before you use it.',
            };
        }

        if (/zerodivisionerror|divided by 0/i.test(s)) {
            return {
                title: 'You tried to divide by zero.',
                hint: 'Check that the divisor is not 0 before dividing.',
            };
        }

        if (/nomethoderror|undefined method/i.test(s)) {
            const match = stderr.match(/undefined method ['`"]([^'"`]+)['"`]/i);
            const name = match?.[1];
            return {
                title: name
                    ? `You called "${name}" on a value that does not have that method.`
                    : 'You called a method that does not exist on that value.',
                hint: 'Check the spelling and the type of the object.',
            };
        }

        if (/typeerror/i.test(s)) {
            if (/no implicit conversion/i.test(s)) {
                return {
                    title: 'You tried to combine values of different types.',
                    hint: 'Use .to_s or .to_i to convert values before combining them.',
                };
            }
            return {
                title: 'A value was used in a way Ruby does not allow.',
                hint: 'Check that your variable types match what the operation expects.',
            };
        }

        if (/indexerror|array index out of range/i.test(s)) {
            return {
                title: 'You tried to access a position that does not exist in an array.',
                hint: 'Remember: array indexes start at 0.',
            };
        }

        if (/keyerror|key not found/i.test(s)) {
            return {
                title: 'You tried to access a hash key that does not exist.',
                hint: 'Use hash.fetch(key, default) if the key might be missing.',
            };
        }

        if (/argumenterror|wrong number of arguments/i.test(s)) {
            return {
                title: 'You called a method with the wrong number of arguments.',
                hint: 'Check the method definition to see how many arguments it expects.',
            };
        }

        if (/syntaxerror/i.test(s)) {
            return {
                title: 'There is a syntax error in your code.',
                hint: 'Check for missing end statements, unmatched brackets, or typos.',
            };
        }
    }

    return null;
}

/**
 * Short-format language name for the UI.
 */
export function languageLabel(language: RuntimeLanguage): string {
    return language === 'PYTHON' ? 'Python' : 'Ruby';
}
