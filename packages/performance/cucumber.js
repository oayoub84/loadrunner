module.exports = {
    default: {
        paths: ['packages/performance/features/**/*.feature'],
        require: ['packages/performance/step-definitions/**/*.ts'],
        requireModule: ['ts-node/register'],
        format: ['progress-bar', 'html:dist/cucumber/cucumber-report.html'],
    },
};
