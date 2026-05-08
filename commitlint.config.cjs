/**
 * Conventional Commits enforcement.
 *
 * Format: <type>(<scope>): <subject>
 *
 * Examples:
 *   feat(portfolio): add filter pills above the curated grid
 *   fix(about): correct typo in cameras list
 *   docs(deploy): add fallback deploys section
 *   chore(deps): bump next 16.2.5 -> 16.2.6
 *
 * Allowed types come from @commitlint/config-conventional:
 *   feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
 *
 * Scope is optional but encouraged. Common scopes for this project:
 *   home, portfolio, about, packages, faq, contact, hero, gallery, lightbox,
 *   filter, header, footer, mdx, deploy, docs, deps, ops
 */
module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Allow longer subject lines than the default 100 — body-paragraph
    // commit messages are how this project rolls.
    "header-max-length": [2, "always", 120],
    // Don't fight Jacob on case in the subject — let the writer choose.
    "subject-case": [0],
  },
};
