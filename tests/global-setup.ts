import { FullConfig } from '@playwright/test'

// Add any environment variables that must be set for the test suite to run.
const REQUIRED_ENV_VARS = ['EZRA_TEST_EMAIL', 'EZRA_TEST_PASSWORD'] as const

async function globalSetup(_config: FullConfig): Promise<void> {
    const missing = REQUIRED_ENV_VARS.filter(name => !process.env[name])
    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variable(s): ${missing.join(', ')}. ` +
            `Set them in your shell or a .env file before running the tests.`
        )
    }
}

export default globalSetup
