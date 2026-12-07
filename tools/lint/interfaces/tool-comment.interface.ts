/** Comment of a tool or a configuration file, with whether nothing but spaces comes before it on its line. */
export interface ToolComment {
  readonly text: string;
  readonly line: number;
  readonly lineCount: number;
  readonly isOwnLine: boolean;
}
