/** Checks the dependency rule of Clean Architecture: dependencies only point inwards. */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-independent',
      comment: 'Entities must not depend on any outer layer.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: '^src/(application|adapters|infrastructure)' },
    },
    {
      name: 'application-depends-only-on-domain',
      comment: 'Use cases must not depend on adapters or infrastructure.',
      severity: 'error',
      from: { path: '^src/application' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'adapters-do-not-depend-on-infrastructure',
      comment: 'Interface adapters must not depend on frameworks and drivers.',
      severity: 'error',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
    {
      name: 'core-has-no-external-libraries',
      comment: 'Entities and use cases must not import Node modules or npm packages.',
      severity: 'error',
      from: { path: '^src/(domain|application)' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-no-pkg'] },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
  },
};
