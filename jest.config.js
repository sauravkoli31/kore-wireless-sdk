module.exports = {
  preset: 'ts-jest',
  testEnvironment: '<rootDir>/tests/helpers/environment.js',
  roots: ['<rootDir>/tests'],
  globals: {
    'ts-jest': { tsconfig: '<rootDir>/tests/tsconfig.json' }
  }
};
