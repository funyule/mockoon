declare module 'range-parser' {
    export interface Range {
        start: number;
        end: number;
    }

    export interface Result {
        code: number;
        type: string;
        ranges: readonly Range[];
    }

    export function parse(size: number, str: string): Result;
}
