export const DIRECTIVE_WITH_REASON: RegExp = /^\/\/ (?:eslint-disable-next-line \S.*? -- \S|@ts-expect-error \S)/;
export const PURE_ANNOTATION: RegExp = /^\/\*\s*[@#]__PURE__\s*\*\/$/;
export const SECTION_MARKERS = [
  'INJECTORS',
  'EVENT BINDING',
  'DATA BINDING',
  'LISTENERS',
  'CONTROL VARIABLES',
  'DERIVED STATE',
  'LIFECYCLE HOOKS',
  'ACTIONS',
  'HANDLERS',
  'GETTERS & SETTERS',
  'VALIDATIONS',
  'AUXILIARY FUNCTIONS',
] as const;
export const SECTION_MARKER_COMMENT: RegExp = /^\/\/ ([A-Z][A-Z &]*)$/;
export const TOOL_DIRECTIVE_COMMENT: RegExp = /^\/\/\s*(?:eslint-|@ts-|prettier-ignore)/;
export const ACTION_VERSION_COMMENT: RegExp = /^# v\d+(?:\.\d+)*$/;
// A computed type that works as a function of types may start with another verb
export const TEMPLATE_JSDOC_VERBS: ReadonlyArray<string> = [
  'Chooses',
  'Contains',
  'Defines',
  'Describes',
  'Gives',
  'Holds',
  'Keeps',
  'Lists',
  'Matches',
  'Names',
  'Represents',
  'Sets',
  'Stores',
];
export const INLINE_CODE: RegExp = /`[^`\n]*`/g;
export const EXAMPLE_TAG_LINE: RegExp = /@example.*$/gm;
