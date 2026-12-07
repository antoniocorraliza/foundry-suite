/** Comment of a script, JSON or YAML file, with whether nothing but spaces comes before it on its line. */
export interface FileComment {
  readonly text: string;
  readonly line: number;
  readonly lineCount: number;
  readonly isOwnLine: boolean;
}
