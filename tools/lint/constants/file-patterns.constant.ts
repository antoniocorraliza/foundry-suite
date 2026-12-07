export const CHECKED_FILE: RegExp = /\.(?:ts|cts|mts|mjs|js|json|ya?ml|md|html|css|scss)$/;
export const LIBRARY_CODE_FILE: RegExp = /^projects\/(?!.*\.(?:spec|test-d)\.ts$).*\.ts$/;
// Global style sheets of UI: public classes fixed by its design
export const LIBRARY_COMPONENT_STYLE_FILE: RegExp = /^projects\/(?![^/]+\/[^/]+\/styles\/).*\.s?css$/;
export const LIBRARY_STYLE_FILE: RegExp = /^projects\/.*\.s?css$/;
export const LIBRARY_TEMPLATE_FILE: RegExp = /^projects\/.*\.html$/;
export const LIBRARY_TYPESCRIPT_FILE: RegExp = /^projects\/.*\.ts$/;
export const LOCKFILE: RegExp = /(?:^|\/)package-lock\.json$/;
export const MARKDOWN_FILE: RegExp = /\.md$/;
export const SPEC_FILE: RegExp = /\.(?:spec|test-d)\.ts$/;
export const TYPESCRIPT_FILE: RegExp = /\.ts$/;
export const LIBRARY_DEFINITION_FILE: RegExp = /^projects\/.*\/(?:constants|interfaces|types)\/[^/]+(?<!\.spec|\.test-d)\.ts$/;
export const TOOL_COMMENT_FILE: RegExp = /^(?!projects\/).*\.(?:ts|cts|mts|mjs|js|json|ya?ml)$/;
